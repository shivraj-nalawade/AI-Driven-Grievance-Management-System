# backend/core/mutations.py
import graphene
from graphene_file_upload.scalars import Upload
from graphql_jwt.decorators import login_required, permission_required
from django.core.exceptions import ValidationError, PermissionDenied
from .permissions import officer_required, has_role
from django.utils import timezone
from .types import GrievanceInput, GrievanceType, DepartmentType, UserType
from .models import Grievance, Category, StatusHistory, Department, UserProfile
from django.contrib.auth.models import User
from .services import auto_assign_grievance
from .validators import validate_mobile
import uuid

class SubmitGrievance(graphene.Mutation):
    """Public mutation: Citizen submits complaint"""
    class Arguments:
        input = GrievanceInput(required=True)
    
    grievance = graphene.Field(GrievanceType)
    
    @staticmethod
    def mutate(root, info, input):
        # Validate mobile number
        validate_mobile(input.citizen_mobile)
        
        # Get category and department
        try:
            category = Category.objects.get(id=input.category_id)
            department = category.department
        except Category.DoesNotExist:
            raise Exception("Invalid category selected")
        
        # Create grievance
        grievance = Grievance(
            citizen_name=input.citizen_name,
            citizen_mobile=input.citizen_mobile,
            citizen_email=input.citizen_email if hasattr(input, 'citizen_email') else None,
            subject=input.subject,
            description=input.description,
            category=category,
            department=department,
            status='SUBMITTED'
        )
        
        # Generate complaint ID
        unique_str = str(uuid.uuid4().hex[:6]).upper()
        grievance.complaint_id = f"GRV-{timezone.now().strftime('%Y%m')}-{unique_str}"
        
        grievance.save()
        
        # Auto-assign grievance using round-robin algorithm
        success, message = auto_assign_grievance(grievance)
        if success:
            status_remarks = f"Complaint submitted and {message}"
        else:
            status_remarks = f"Complaint submitted. {message}"
        
        # Create initial status history
        StatusHistory.objects.create(
            grievance=grievance,
            status='SUBMITTED',
            remarks=status_remarks,
            updated_by=None
        )
        
        return SubmitGrievance(grievance=grievance)

class SubmitFeedback(graphene.Mutation):
    """Public mutation: Citizen submits feedback"""
    class Arguments:
        complaint_id = graphene.String(required=True)
        mobile = graphene.String(required=True)
        rating = graphene.Int(required=True)
        comments = graphene.String()
    
    grievance = graphene.Field(GrievanceType)
    
    @staticmethod
    def mutate(root, info, complaint_id, mobile, rating, comments=None):
        # Validate rating
        if not 1 <= rating <= 5:
            raise Exception("Rating must be between 1 and 5")
        
        # Find grievance
        try:
            grievance = Grievance.objects.get(
                complaint_id=complaint_id,
                citizen_mobile=mobile,
                status='RESOLVED'
            )
        except Grievance.DoesNotExist:
            raise Exception("Complaint not found or not resolved")
        
        # Check if already closed
        if grievance.status == 'CLOSED':
            raise Exception("Complaint already closed")
        
        # Update feedback and close
        grievance.citizen_rating = rating
        grievance.citizen_feedback = comments
        grievance.status = 'CLOSED'
        grievance.save()
        
        # Add status history
        StatusHistory.objects.create(
            grievance=grievance,
            status='CLOSED',
            remarks=f'Feedback received. Rating: {rating}/5',
            updated_by=None
        )
        
        return SubmitFeedback(grievance=grievance)

class UpdateGrievanceStatus(graphene.Mutation):
    """Authenticated mutation: Officer updates status"""
    class Arguments:
        id = graphene.ID(required=True)
        status = graphene.String(required=True)
        remarks = graphene.String(required=True)
        attachment = Upload()
    
    grievance = graphene.Field(GrievanceType)
    
    @officer_required  # This uses our custom decorator from permissions.py
    def mutate(self, info, id, status, remarks, attachment=None):
        user = info.context.user
        
        # Validate status transition
        valid_statuses = ['SUBMITTED', 'UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']
        if status not in valid_statuses:
            raise Exception(f"Invalid status. Must be one of: {', '.join(valid_statuses)}")
        
        # Get grievance
        try:
            grievance = Grievance.objects.get(id=id)
        except Grievance.DoesNotExist:
            raise Exception("Grievance not found")
        
        # Check permissions (officer must be assigned)
        if grievance.assigned_to != user:
            # Check if user is department head
            from .models import UserProfile
            try:
                profile = UserProfile.objects.get(user=user)
                if profile.role != 'DEPT_HEAD' or profile.department != grievance.department:
                    raise Exception("You don't have permission to update this grievance")
            except UserProfile.DoesNotExist:
                raise Exception("You don't have permission to update this grievance")
        
        # Update status
        old_status = grievance.status
        grievance.status = status
        
        # If resolved, set resolved_at
        if status == 'RESOLVED' and not grievance.resolved_at:
            grievance.resolved_at = timezone.now()
        
        grievance.save()
        
        # Create status history
        StatusHistory.objects.create(
            grievance=grievance,
            status=status,
            remarks=remarks,
            updated_by=user
        )
        
        # TODO: Handle file upload if attachment provided
        
        return UpdateGrievanceStatus(grievance=grievance)


class AssignGrievance(graphene.Mutation):
    """Authenticated mutation: Department head or admin assigns grievance to officer"""
    class Arguments:
        grievance_id = graphene.ID(required=True)
        officer_id = graphene.ID(required=True)
        remarks = graphene.String(default_value="Manually assigned")
    
    grievance = graphene.Field(GrievanceType)
    success = graphene.Boolean()
    message = graphene.String()
    
    @staticmethod
    def mutate(root, info, grievance_id, officer_id, remarks):
        user = info.context.user
        
        # Check authentication
        if not user.is_authenticated:
            raise PermissionDenied("Authentication required")
        
        # Get user's profile
        try:
            user_profile = UserProfile.objects.get(user=user)
        except UserProfile.DoesNotExist:
            raise PermissionDenied("User profile not found")
        
        # Check permissions: Only DEPT_HEAD and SUPER_ADMIN can assign
        if user_profile.role not in ['DEPT_HEAD', 'SUPER_ADMIN']:
            raise PermissionDenied("Only department heads and admins can assign grievances")
        
        # Get grievance
        try:
            grievance = Grievance.objects.get(id=grievance_id)
        except Grievance.DoesNotExist:
            raise Exception("Grievance not found")
        
        # Check if user can assign this grievance
        if user_profile.role == 'DEPT_HEAD':
            # Department head can only assign grievances in their department
            if grievance.department != user_profile.department:
                raise PermissionDenied("You can only assign grievances in your department")
        
        # Get officer to assign
        try:
            officer = User.objects.get(id=officer_id)
            officer_profile = UserProfile.objects.get(
                user=officer,
                role='OFFICER',
                department=grievance.department,
                is_active=True
            )
        except (User.DoesNotExist, UserProfile.DoesNotExist):
            raise Exception("Officer not found or not in this department")
        
        # Assign grievance
        grievance.assigned_to = officer
        grievance.save()
        
        # Create status history
        StatusHistory.objects.create(
            grievance=grievance,
            status=grievance.status,
            remarks=f"{remarks} by {user.username}",
            updated_by=user
        )
        
        return AssignGrievance(
            grievance=grievance,
            success=True,
            message=f"Grievance assigned to {officer.username}"
        )


class ReassignGrievance(graphene.Mutation):
    """Authenticated mutation: Reassign grievance to a different officer"""
    class Arguments:
        grievance_id = graphene.ID(required=True)
        new_officer_id = graphene.ID(required=True)
        reason = graphene.String(required=True)
    
    grievance = graphene.Field(GrievanceType)
    success = graphene.Boolean()
    message = graphene.String()
    
    @staticmethod
    def mutate(root, info, grievance_id, new_officer_id, reason):
        user = info.context.user
        
        # Check authentication
        if not user.is_authenticated:
            raise PermissionDenied("Authentication required")
        
        # Get user's profile
        try:
            user_profile = UserProfile.objects.get(user=user)
        except UserProfile.DoesNotExist:
            raise PermissionDenied("User profile not found")
        
        # Check permissions: Only DEPT_HEAD and SUPER_ADMIN can reassign
        if user_profile.role not in ['DEPT_HEAD', 'SUPER_ADMIN']:
            raise PermissionDenied("Only department heads and admins can reassign grievances")
        
        # Get grievance
        try:
            grievance = Grievance.objects.get(id=grievance_id)
        except Grievance.DoesNotExist:
            raise Exception("Grievance not found")
        
        # Check if user can reassign this grievance
        if user_profile.role == 'DEPT_HEAD':
            if grievance.department != user_profile.department:
                raise PermissionDenied("You can only reassign grievances in your department")
        
        # Get new officer
        try:
            new_officer = User.objects.get(id=new_officer_id)
            new_officer_profile = UserProfile.objects.get(
                user=new_officer,
                role='OFFICER',
                department=grievance.department,
                is_active=True
            )
        except (User.DoesNotExist, UserProfile.DoesNotExist):
            raise Exception("Officer not found or not in this department")
        
        # Store old assignment for history
        old_officer = grievance.assigned_to
        
        # Reassign grievance
        grievance.assigned_to = new_officer
        grievance.save()
        
        # Create status history
        reassign_message = f"Reassigned from {old_officer.username if old_officer else 'Unassigned'} to {new_officer.username}. Reason: {reason}"
        StatusHistory.objects.create(
            grievance=grievance,
            status=grievance.status,
            remarks=reassign_message,
            updated_by=user
        )
        
        return ReassignGrievance(
            grievance=grievance,
            success=True,
            message=f"Grievance reassigned to {new_officer.username}"
        )


class SimpleDepartmentInput(graphene.InputObjectType):
    """Simple input for adding new departments (name + one-liner only)"""
    name = graphene.String(required=True)
    short_description = graphene.String(required=True)
    contact_phone = graphene.String(default_value="1800-11-2200")

class AddSimpleDepartmentMutation(graphene.Mutation):
    """Add a new department with minimal information"""
    class Arguments:
        input = SimpleDepartmentInput(required=True)
    
    department = graphene.Field(DepartmentType)
    
    @login_required
    @permission_required('core.add_department')
    def mutate(self, info, input):
        try:
            # Auto-generate slug from name
            from django.utils.text import slugify
            
            department = Department.objects.create(
                name=input.name,
                slug=slugify(input.name),
                short_description=input.short_description,
                description=f"Department for {input.name.lower()} related services.",
                icon='fa-building',  # Default icon
                color='blue',  # Default color
                default_resolution_days=30,
                contact_phone=input.contact_phone,
                contact_email=f"{slugify(input.name)}@municipal.gov.in",
                is_active=True,
                display_order=Department.objects.count() + 1  # Add at end
            )
            
            return AddSimpleDepartmentMutation(department=department)
            
        except Exception as e:
            raise ValidationError(f"Error creating department: {str(e)}")

class Mutation(graphene.ObjectType):
    # Public mutations
    submit_grievance = SubmitGrievance.Field()
    submit_feedback = SubmitFeedback.Field()
    
    # Authenticated mutations
    update_grievance_status = UpdateGrievanceStatus.Field()
    assign_grievance = AssignGrievance.Field()
    reassign_grievance = ReassignGrievance.Field()
    
    # Admin mutation
    add_simple_department = AddSimpleDepartmentMutation.Field()  