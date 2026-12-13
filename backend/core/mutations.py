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
from .utils import NotificationService # Added for Week 3
import uuid
from .tasks import send_registration_notifications_task, send_status_update_notification_task

class SubmitGrievance(graphene.Mutation):
    """Public mutation: Citizen submits complaint with attachments and auto-notification"""
    class Arguments:
        input = GrievanceInput(required=True)
        files = graphene.List(Upload) 
    
    grievance = graphene.Field(GrievanceType)
    
    @staticmethod
    def mutate(root, info, input, files=None):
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

        # 2. Handle File Uploads
        if files:
            for f in files:
                GrievanceAttachment.objects.create(
                    grievance=grievance,
                    file=f,
                    file_type='Original Complaint', 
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

        # 5. WEEK 3: Handed off to Celery Task for background processing
        # 5. WEEK 3: Handed off to Celery Task for background processing
        print("DEBUG: Reached notification dispatch", flush=True)
        print(f"DEBUG: Grievance ID: {grievance.id}", flush=True)
        print(f"DEBUG: Broker: {send_registration_notifications_task.app.conf.broker_url}", flush=True)

        task = send_registration_notifications_task.delay(grievance.id)

        print(f"DEBUG: Celery Task ID: {task.id}", flush=True)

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
        if not 1 <= rating <= 5:
            raise Exception("Rating must be between 1 and 5")
        
        try:
            grievance = Grievance.objects.get(
                complaint_id=complaint_id,
                citizen_mobile=mobile,
                status='RESOLVED'
            )
        except Grievance.DoesNotExist:
            raise Exception("Complaint not found or not resolved")
        
        if grievance.status == 'CLOSED':
            raise Exception("Complaint already closed")
        
        grievance.citizen_rating = rating
        grievance.citizen_feedback = comments
        grievance.status = 'CLOSED'
        grievance.save()
        
        StatusHistory.objects.create(
            grievance=grievance,
            status='CLOSED',
            remarks=f'Feedback received. Rating: {rating}/5',
            updated_by=None
        )
        
        return SubmitFeedback(grievance=grievance)

class UpdateGrievanceStatus(graphene.Mutation):
    class Arguments:
        id = graphene.String(required=True) 
        status = graphene.String(required=True)
        remarks = graphene.String(required=True)
        resolution_summary = graphene.String()
        attachment = Upload()

    grievance = graphene.Field(GrievanceType)

    @classmethod
    @officer_required
    def mutate(cls, root, info, id, status, remarks, resolution_summary=None, attachment=None):
        user = info.context.user
        try:
            grievance = Grievance.objects.get(complaint_id=id)
        except Grievance.DoesNotExist:
            raise Exception("Grievance not found")

        profile = UserProfile.objects.get(user=user)
        is_assigned = grievance.assigned_to == user
        is_dept_head = (profile.role == 'DEPT_HEAD' and profile.department == grievance.department)
        
        if not (is_assigned or is_dept_head):
            raise Exception("Unauthorized: You must be the assigned officer or Dept Head.")

        valid_transitions = {
            'SUBMITTED': ['UNDER_REVIEW'],
            'UNDER_REVIEW': ['IN_PROGRESS', 'RESOLVED'],
            'IN_PROGRESS': ['RESOLVED'],
            'RESOLVED': ['CLOSED'],
            'CLOSED': []
        }

        if status not in valid_transitions.get(grievance.status, []):
            raise Exception(f"Illegal Transition: Cannot move from {grievance.status} to {status}.")

        if status == 'RESOLVED':
            if not resolution_summary or len(resolution_summary) < 15:
                raise Exception("Validation Error: A resolution summary (min 15 chars) is mandatory to resolve a grievance.")
            
            grievance.resolution_summary = resolution_summary
            grievance.resolved_at = timezone.now()

        grievance.status = status
        grievance.save()

        StatusHistory.objects.create(
            grievance=grievance,
            status=status,
            remarks=remarks,
            updated_by=user
        )

        # 7. WEEK 3: Handed off to Celery Task for background status update
        send_status_update_notification_task.delay(grievance.id, status, remarks)

        if attachment:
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
    class Arguments:
        id = graphene.ID(required=True)
        reason = graphene.String(required=True)

    grievance = graphene.Field(GrievanceType)

    @officer_required
    def mutate(self, info, id, reason):
        user = info.context.user
        try:
            grievance = Grievance.objects.get(id=id)
        except Grievance.DoesNotExist:
            raise Exception("Grievance not found")

        if grievance.assigned_to != user:
            raise Exception("You can only escalate grievances assigned to you.")

        if grievance.status in ['RESOLVED', 'CLOSED']:
            raise Exception("Cannot escalate a resolved or closed grievance.")

        old_status = grievance.status
        grievance.assigned_to = None 
        grievance.save()

        StatusHistory.objects.create(
            grievance=grievance,
            status=old_status,
            remarks=f"ESCALATED by {user.username}. Reason: {reason}",
            updated_by=user
        )

        dept_head = UserProfile.objects.filter(department=grievance.department, role='DEPT_HEAD', is_active=True).first()
        if dept_head:
            NotificationService.send_email(
                dept_head.user.email,
                f"Urgent: Escalation Alert {grievance.complaint_id}",
                f"Officer {user.username} escalated a grievance. Reason: {reason}",
                grievance=grievance
            )

        return EscalateGrievance(grievance=grievance)

class AssignGrievance(graphene.Mutation):
    class Arguments:
        grievance_id = graphene.ID(required=True)
        officer_id = graphene.ID(required=True)
        remarks = graphene.String(default_value="Manually assigned")
    
    grievance = graphene.Field(GrievanceType)
    success = graphene.Boolean()
    message = graphene.String()
    
    @department_head_required 
    def mutate(self, info, grievance_id, officer_id, remarks):
        user = info.context.user
        try:
            grievance = Grievance.objects.get(id=grievance_id)
        except Grievance.DoesNotExist:
            raise Exception("Grievance not found")
        
        head_profile = UserProfile.objects.get(user=user)
        if head_profile.role == 'DEPT_HEAD' and grievance.department != head_profile.department:
            raise PermissionDenied("You can only assign grievances within your own department.")
        
        try:
            target_officer = User.objects.get(id=officer_id)
            UserProfile.objects.get(
                user=target_officer,
                role='OFFICER',
                department=grievance.department,
                is_active=True
            )
        except (User.DoesNotExist, UserProfile.DoesNotExist):
            raise Exception("Officer not found, inactive, or not in the correct department.")
        
        grievance.assigned_to = target_officer
        if grievance.status == 'SUBMITTED':
            grievance.status = 'UNDER_REVIEW'
        
        grievance.save()
        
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
        if not user.is_authenticated:
            raise PermissionDenied("Authentication required")
        
        try:
            user_profile = UserProfile.objects.get(user=user)
        except UserProfile.DoesNotExist:
            raise PermissionDenied("User profile not found")
        
        if user_profile.role not in ['DEPT_HEAD', 'SUPER_ADMIN']:
            raise PermissionDenied("Only department heads and admins can reassign grievances")
        
        try:
            grievance = Grievance.objects.get(id=grievance_id)
        except Grievance.DoesNotExist:
            raise Exception("Grievance not found")
        
        if user_profile.role == 'DEPT_HEAD':
            if grievance.department != user_profile.department:
                raise PermissionDenied("You can only reassign grievances in your department")
        
        try:
            new_officer = User.objects.get(id=new_officer_id)
            UserProfile.objects.get(
                user=new_officer,
                role='OFFICER',
                department=grievance.department,
                is_active=True
            )
        except (User.DoesNotExist, UserProfile.DoesNotExist):
            raise Exception("Officer not found or not in this department")
        
        old_officer = grievance.assigned_to
        grievance.assigned_to = new_officer
        grievance.save()
        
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
    name = graphene.String(required=True)
    short_description = graphene.String(required=True)
    contact_phone = graphene.String(default_value="1800-11-2200")

class AddSimpleDepartmentMutation(graphene.Mutation):
    """Add a new department: Restricted strictly to SUPER_ADMIN role"""
    class Arguments:
        input = SimpleDepartmentInput(required=True)
    
    department = graphene.Field(DepartmentType)
    
    @login_required 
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

            # 3. CREATE THE DEPARTMENT (Using Colleague's Theme Colors and Icons)
            department = Department.objects.create(
                name=input.name,
                slug=generated_slug,
                short_description=input.short_description,
                description=f"Official Department for {input.name}.",
                icon='account_balance',  
                color='#0891b2',         
                default_resolution_days=30,
                contact_phone=input.contact_phone,
                contact_email=f"{generated_slug}@municipal.gov.in",
                is_active=True,
                display_order=Department.objects.count() + 1
            )
            return AddSimpleDepartmentMutation(department=department)
        except Exception as e:
            raise Exception(f"Failed to create department: {str(e)}")

class CreateUserMutation(graphene.Mutation):
    """Admin & Dept Head: Create system users (Role-Based Access)"""
    class Arguments:
        username = graphene.String(required=True)
        email = graphene.String(required=True)
        password = graphene.String(required=True)
        role = graphene.String(required=True) 
        department_id = graphene.ID()

    user = graphene.Field(UserType)

    @login_required
    def mutate(self, info, username, email, password, role, department_id=None):
        admin_user = info.context.user
        
        try:
            admin_profile = UserProfile.objects.get(user=admin_user)
        except UserProfile.DoesNotExist:
            raise Exception("Unauthorized: User profile not found.")

        # 1. 🔐 NEW SECURITY LOGIC: Super Admin vs Dept Head
        if admin_profile.role == 'SUPER_ADMIN':
            # Super Admins bypass all restrictions
            pass 
            
        elif admin_profile.role == 'DEPT_HEAD':
            # Dept Heads can ONLY create Officers
            if role != 'OFFICER':
                raise Exception("[GraphQL] Department Heads can only create Officers.")
                
            # 🌟 BULLETPROOF SECURITY FIX: 
            # Ignore whatever ID the frontend sent, and FORCE the new user into the Dept Head's own department!
            department_id = admin_profile.department_id
        else:
            # Block regular Officers and Citizens from hitting this endpoint directly
            raise Exception("[GraphQL] Only Super Admins and Department Heads can add system users.")

        # 2. Create the Django Auth User
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            is_staff=True 
        )

        # 3. Create the UserProfile
        UserProfile.objects.create(
            user=user,
            role=role,
            department_id=department_id,
            is_active=True
        )

        return CreateUserMutation(user=user)

class Mutation(graphene.ObjectType):
    submit_grievance = SubmitGrievance.Field()
    submit_feedback = SubmitFeedback.Field()
    update_grievance_status = UpdateGrievanceStatus.Field()
    escalate_grievance = EscalateGrievance.Field()
    assign_grievance = AssignGrievance.Field()
    reassign_grievance = ReassignGrievance.Field()
    
    # Admin mutations (Combined)
    add_simple_department = AddSimpleDepartmentMutation.Field()
    create_user = CreateUserMutation.Field()