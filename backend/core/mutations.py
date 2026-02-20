# backend/core/mutations.py
import graphene
from graphene_file_upload.scalars import Upload
from .permissions import login_required, officer_required
from django.utils import timezone
from .types import GrievanceInput, GrievanceType
from .models import Grievance, Category, StatusHistory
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
    
    @officer_required  # Use our custom decorator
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

class Mutation(graphene.ObjectType):
    # Public mutations
    submit_grievance = SubmitGrievance.Field()
    submit_feedback = SubmitFeedback.Field()
    
    # Authenticated mutations
    update_grievance_status = UpdateGrievanceStatus.Field()
    escalate_grievance = EscalateGrievance.Field()