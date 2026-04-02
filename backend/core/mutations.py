# backend/core/mutations.py
import graphene
from graphene_file_upload.scalars import Upload
from graphql_jwt.decorators import login_required, permission_required
from django.core.exceptions import ValidationError, PermissionDenied
from .permissions import officer_required, has_role, department_head_required
from django.utils import timezone
from .types import GrievanceInput, GrievanceType, DepartmentType, UserType
from .models import Grievance, Category, StatusHistory, GrievanceAttachment, Department, UserProfile
from django.contrib.auth.models import User
from .services import auto_assign_grievance
from .validators import validate_mobile
import uuid

# class SubmitGrievance(graphene.Mutation):
#     """Public mutation: Citizen submits complaint"""
#     class Arguments:
#         input = GrievanceInput(required=True)
    
#     grievance = graphene.Field(GrievanceType)
    
#     @staticmethod
#     def mutate(root, info, input):
#         # Validate mobile number
#         # validate_mobile(input.citizen_mobile)
        
#         # Get category and department
#         try:
#             category = Category.objects.get(id=input.category_id)
#             department = category.department
#         except Category.DoesNotExist:
#             raise Exception("Invalid category selected")
        
#         # Create grievance
#         grievance = Grievance(
#             citizen_name=input.citizen_name,
#             citizen_mobile=input.citizen_mobile,
#             citizen_email=input.citizen_email if hasattr(input, 'citizen_email') else None,
#             subject=input.subject,
#             description=input.description,
#             category=category,
#             department=department,
#             status='SUBMITTED'
#         )
        
#         # Generate complaint ID
#         unique_str = str(uuid.uuid4().hex[:6]).upper()
#         grievance.complaint_id = f"GRV-{timezone.now().strftime('%Y%m')}-{unique_str}"
        
#         grievance.save()
        
#         # Auto-assign grievance using round-robin algorithm
#         success, message = auto_assign_grievance(grievance)
#         if success:
#             status_remarks = f"Complaint submitted and {message}"
#         else:
#             status_remarks = f"Complaint submitted. {message}"
        
#         # Create initial status history
#         StatusHistory.objects.create(
#             grievance=grievance,
#             status='SUBMITTED',
#             remarks=status_remarks,
#             updated_by=None
#         )
        
#         return SubmitGrievance(grievance=grievance)

class SubmitGrievance(graphene.Mutation):
    """Public mutation: Citizen submits complaint with attachments"""
    class Arguments:
        input = GrievanceInput(required=True)
        # This name MUST match the one in the mutate signature below
        files = graphene.List(Upload) 
    
    grievance = graphene.Field(GrievanceType)
    
    @staticmethod
    def mutate(root, info, input, files=None): # files matches Arguments
        try:
            category = Category.objects.get(id=input.category_id)
            department = category.department
        except Category.DoesNotExist:
            raise Exception("Invalid category selected")
        
        # 1. Create and Save Grievance First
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
        
        unique_str = str(uuid.uuid4().hex[:6]).upper()
        grievance.complaint_id = f"GRV-{timezone.now().strftime('%Y%m')}-{unique_str}"
        grievance.save()

        # 2. Handle File Uploads (GrievanceAttachment)
        if files:
            for f in files:
                GrievanceAttachment.objects.create(
                    grievance=grievance,
                    file=f,
                    file_type='Original Complaint', # Matches your Admin filter
                    uploaded_at=timezone.now()
                )
        
        # 3. Auto-assign logic
        success, message = auto_assign_grievance(grievance)
        status_remarks = f"Complaint submitted and {message}" if success else f"Complaint submitted. {message}"
        
        # 4. History Log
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
    class Arguments:
        # Change this to 'id' but make it a String
        id = graphene.String(required=True) 
        status = graphene.String(required=True)
        remarks = graphene.String(required=True)
        resolution_summary = graphene.String()
        attachment = Upload()

    grievance = graphene.Field(GrievanceType)

    @classmethod
    @officer_required
    def mutate(cls, root, info, id, status, remarks, resolution_summary=None, attachment=None):
        # Now 'id' will contain the string 'GRV-202603-CF4503'
        user = info.context.user
        try:
            # We search the complaint_id column using the 'id' variable
            grievance = Grievance.objects.get(complaint_id=id)
        except Grievance.DoesNotExist:
            raise Exception("Grievance not found")

        # 2. Permission Check (Assigned Officer or Department Head)
        from .models import UserProfile
        profile = UserProfile.objects.get(user=user)
        is_assigned = grievance.assigned_to == user
        is_dept_head = (profile.role == 'DEPT_HEAD' and profile.department == grievance.department)
        
        if not (is_assigned or is_dept_head):
            raise Exception("Unauthorized: You must be the assigned officer or Dept Head.")

        # 3. State Machine Transition Validation (Day 12 Rule)
        valid_transitions = {
            'SUBMITTED': ['UNDER_REVIEW'],
            'UNDER_REVIEW': ['IN_PROGRESS', 'RESOLVED'],
            'IN_PROGRESS': ['RESOLVED'],
            'RESOLVED': ['CLOSED'],
            'CLOSED': []
        }

        if status not in valid_transitions.get(grievance.status, []):
            raise Exception(f"Illegal Transition: Cannot move from {grievance.status} to {status}.")

        # 4. Mandatory Resolution Summary Check (Day 12 Rule)
        if status == 'RESOLVED':
            if not resolution_summary or len(resolution_summary) < 15:
                raise Exception("Validation Error: A resolution summary (min 15 chars) is mandatory to resolve a grievance.")
            
            grievance.resolution_summary = resolution_summary
            grievance.resolved_at = timezone.now()

        # 5. Save updates and log history
        grievance.status = status
        grievance.save()

        # 6. Create Status History entry (Audit Trail)
        from .models import StatusHistory
        StatusHistory.objects.create(
            grievance=grievance,
            status=status,
            remarks=remarks,
            updated_by=user
        )

        # 7. Handle File Upload (Resolution Attachment)
        if attachment:
            # Check file size (max 10MB per PRD)
            if attachment.size > 10 * 1024 * 1024:
                raise Exception("File too large. Max size is 10MB.")
                
            GrievanceAttachment.objects.create(
                grievance=grievance,
                file=attachment,
                uploaded_by=user,
                file_type='RESOLUTION' if status == 'RESOLVED' else 'PROCESS'
            )

        return UpdateGrievanceStatus(grievance=grievance)
    
class EscalateGrievance(graphene.Mutation):
    """
    Mutation for Officers to escalate a grievance to their Department Head.
    """
    class Arguments:
        id = graphene.ID(required=True)
        reason = graphene.String(required=True)

    grievance = graphene.Field(GrievanceType)

    @officer_required
    def mutate(self, info, id, reason):
        user = info.context.user
        
        # 1. Fetch the grievance
        try:
            # Using get(id=id) since you aren't using relay global IDs here
            grievance = Grievance.objects.get(id=id)
        except Grievance.DoesNotExist:
            raise Exception("Grievance not found")

        # 2. Validation: Only the assigned officer can escalate their own task
        if grievance.assigned_to != user:
            raise Exception("You can only escalate grievances assigned to you.")

        # 3. Validation: Cannot escalate if already finished
        if grievance.status in ['RESOLVED', 'CLOSED']:
            raise Exception("Cannot escalate a resolved or closed grievance.")

        # 4. Business Logic: Unassign and update status
        # Note: We keep the department the same so the Dept Head can see it in their dashboard
        old_status = grievance.status
        grievance.assigned_to = None 
        # Optional: You could create a new status 'ESCALATED' in models.py 
        # if you want a specific filter for it, otherwise we keep it in current status 
        # but the lack of 'assigned_to' marks it as needing attention.
        
        grievance.save()

        # 5. Record in StatusHistory
        StatusHistory.objects.create(
            grievance=grievance,
            status=old_status,
            remarks=f"ESCALATED by {user.username}. Reason: {reason}",
            updated_by=user
        )

        # 6. Notification Log (Week 3 Hook)
        from .models import NotificationLog
        NotificationLog.objects.create(
            notification_type='EMAIL',
            recipient=grievance.department.name, # Logic: Notify the Dept Head of this dept
            subject=f"Escalation Alert: {grievance.complaint_id}",
            message=f"Officer {user.username} has escalated grievance {grievance.complaint_id}. Reason: {reason}",
            status='PENDING', # Will be picked up by Celery in Week 3
            grievance=grievance
        )

        return EscalateGrievance(grievance=grievance)


class AssignGrievance(graphene.Mutation):
    """
    Authenticated mutation: Dept Head or Admin assigns grievance to an officer.
    Strictly enforces department boundaries and status transitions.
    """
    class Arguments:
        grievance_id = graphene.ID(required=True)
        officer_id = graphene.ID(required=True)
        remarks = graphene.String(default_value="Manually assigned")
    
    grievance = graphene.Field(GrievanceType)
    success = graphene.Boolean()
    message = graphene.String()
    
    @department_head_required # Replaces manual auth and role checks
    def mutate(self, info, grievance_id, officer_id, remarks):
        user = info.context.user
        
        # 1. Fetch Grievance
        try:
            grievance = Grievance.objects.get(id=grievance_id)
        except Grievance.DoesNotExist:
            raise Exception("Grievance not found")
        
        # 2. Fetch Admin/Head Profile for Dept Validation
        head_profile = UserProfile.objects.get(user=user)
        
        # 3. Permission Check: Dept Head must stay in their department [cite: 180]
        if head_profile.role == 'DEPT_HEAD' and grievance.department != head_profile.department:
            raise PermissionDenied("You can only assign grievances within your own department.")
        
        # 4. Fetch and Validate Target Officer
        try:
            target_officer = User.objects.get(id=officer_id)
            officer_profile = UserProfile.objects.get(
                user=target_officer,
                role='OFFICER',
                department=grievance.department,
                is_active=True
            )
        except (User.DoesNotExist, UserProfile.DoesNotExist):
            raise Exception("Officer not found, inactive, or not in the correct department.")
        
        # 5. Perform Assignment and Auto-Update Status 
        grievance.assigned_to = target_officer
        
        # Transition status if it's currently at the start of the pipeline
        if grievance.status == 'SUBMITTED':
            grievance.status = 'UNDER_REVIEW'
        
        grievance.save()
        
        # 6. Create Status History (Audit Trail) [cite: 122]
        StatusHistory.objects.create(
            grievance=grievance,
            status=grievance.status,
            remarks=f"{remarks}. Assigned to {target_officer.username} by {user.username}.",
            updated_by=user
        )
        
        return AssignGrievance(
            grievance=grievance,
            success=True,
            message=f"Grievance {grievance.complaint_id} assigned to {target_officer.username}."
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
    """Add a new department: Restricted strictly to SUPER_ADMIN role"""
    class Arguments:
        input = SimpleDepartmentInput(required=True)
    
    department = graphene.Field(DepartmentType)
    
    @login_required # Ensures user is logged in
    def mutate(self, info, input):
        user = info.context.user
        
        # 🛡️ 1. ROLE-BASED ACCESS CONTROL (Day 15-16 Logic)
        try:
            profile = UserProfile.objects.get(user=user)
            if profile.role != 'SUPER_ADMIN':
                raise PermissionDenied("Access Denied: Only Super Admins can create departments.")
        except UserProfile.DoesNotExist:
            raise PermissionDenied("User profile not found. Access denied.")

        try:
            from django.utils.text import slugify
            
            # 🛡️ 2. CHECK FOR EXISTING SLUG (Avoid duplicates)
            generated_slug = slugify(input.name)
            if Department.objects.filter(slug=generated_slug).exists():
                raise ValidationError(f"A department with slug '{generated_slug}' already exists.")

            # 3. CREATE THE DEPARTMENT
            department = Department.objects.create(
                name=input.name,
                slug=generated_slug,
                short_description=input.short_description,
                description=f"Official Department for {input.name}.",
                icon='account_balance',  # Consistent default icon for Material Symbols
                color='#0891b2',         # Standard cyan theme color
                contact_phone=input.contact_phone,
                contact_email=f"{generated_slug}@municipal.gov.in",
                is_active=True,
                display_order=Department.objects.count() + 1
            )
            
            return AddSimpleDepartmentMutation(department=department)
            
        except Exception as e:
            # Catch specific errors or return generic failure
            raise Exception(f"Failed to create department: {str(e)}")



class CreateUserMutation(graphene.Mutation):
    class Arguments:
        username = graphene.String(required=True)
        email = graphene.String(required=True)
        password = graphene.String(required=True)
        role = graphene.String(required=True) # 'SUPER_ADMIN', 'DEPT_HEAD', or 'OFFICER'
        department_id = graphene.ID()

    user = graphene.Field(UserType)

    @login_required
    def mutate(self, info, username, email, password, role, department_id=None):
        admin_user = info.context.user
        # Check if requester is Super Admin
        admin_profile = UserProfile.objects.get(user=admin_user)
        if admin_profile.role != 'SUPER_ADMIN':
            raise Exception("Only Super Admins can add system users.")

        # 1. Create the Base Django User
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            is_staff=True # System users should generally have staff access
        )

        # 2. Create the UserProfile
        UserProfile.objects.create(
            user=user,
            role=role,
            department_id=department_id,
            is_active=True
        )

        return CreateUserMutation(user=user)
    


class Mutation(graphene.ObjectType):
    # Public mutations
    submit_grievance = SubmitGrievance.Field()
    submit_feedback = SubmitFeedback.Field()
    
    # Authenticated mutations
    update_grievance_status = UpdateGrievanceStatus.Field()
    escalate_grievance = EscalateGrievance.Field()
    assign_grievance = AssignGrievance.Field()
    reassign_grievance = ReassignGrievance.Field()
    
    # Admin mutation
    add_simple_department = AddSimpleDepartmentMutation.Field()

    create_user = CreateUserMutation.Field()
