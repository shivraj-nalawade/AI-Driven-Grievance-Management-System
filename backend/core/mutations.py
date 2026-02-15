# backend/core/mutations.py
import graphene
from graphene_file_upload.scalars import Upload
from graphql_jwt.decorators import login_required, permission_required
from django.core.exceptions import ValidationError
from .permissions import officer_required  # Correct import - uses our custom decorator
from django.utils import timezone
from .types import GrievanceInput, GrievanceType, DepartmentType  # ADDED DepartmentType
from .models import Grievance, Category, StatusHistory, Department  # ADDED Department
import uuid

class SubmitGrievance(graphene.Mutation):
    """Public mutation: Citizen submits complaint"""
    class Arguments:
        input = GrievanceInput(required=True)
    
    grievance = graphene.Field(GrievanceType)
    
    @staticmethod
    def mutate(root, info, input):
        # Validate mobile number
        # validate_mobile(input.citizen_mobile)
        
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
        
        # Create initial status history
        StatusHistory.objects.create(
            grievance=grievance,
            status='SUBMITTED',
            remarks='Complaint submitted by citizen',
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
    
    # Admin mutation
    add_simple_department = AddSimpleDepartmentMutation.Field()  