# backend/core/mutations.py
import graphene
from graphene_file_upload.scalars import Upload
from .permissions import login_required, officer_required
from django.utils import timezone
from .types import GrievanceInput, GrievanceType
from .models import Grievance, Category, StatusHistory, GrievanceAttachment, UserProfile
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
    """Authenticated mutation: Officer updates status with business rules"""
    class Arguments:
        id = graphene.ID(required=True)
        status = graphene.String(required=True)
        remarks = graphene.String(required=True)
        resolution_summary = graphene.String() # Added for closure
        attachment = Upload()

    grievance = graphene.Field(GrievanceType)

    @officer_required
    def mutate(self, info, id, status, remarks, resolution_summary=None, attachment=None):
        user = info.context.user
        
        # 1. Fetch Grievance
        try:
            grievance = Grievance.objects.get(id=id)
        except Grievance.DoesNotExist:
            raise Exception("Grievance not found")

        # 2. Permission Check (Assigned Officer or Department Head)
        profile = UserProfile.objects.get(user=user)
        is_assigned = grievance.assigned_to == user
        is_dept_head = (profile.role == 'DEPT_HEAD' and profile.department == grievance.department)
        
        if not (is_assigned or is_dept_head):
            raise Exception("Unauthorized: You must be the assigned officer or Dept Head.")

        # 3. Business Rule: Status Transition Validation
        # Order: SUBMITTED -> UNDER_REVIEW -> IN_PROGRESS -> RESOLVED -> CLOSED
        status_ranks = {
            'SUBMITTED': 1, 'UNDER_REVIEW': 2, 'IN_PROGRESS': 3, 
            'RESOLVED': 4, 'CLOSED': 5
        }
        
        if status not in status_ranks:
            raise Exception("Invalid status code provided.")
            
        # Prevent backward movement (e.g., 4 cannot go back to 3) 
        if status_ranks[status] < status_ranks[grievance.status]:
            raise Exception(f"Cannot revert status from {grievance.status} back to {status}.")

        # 4. Mandatory Resolution Logic 
        if status == 'RESOLVED':
            if not resolution_summary or len(resolution_summary) < 50:
                raise Exception("Resolution requires a summary of at least 50 characters.")
            grievance.resolution_summary = resolution_summary
            grievance.resolved_at = timezone.now()

        # 5. Save Main Object
        grievance.status = status
        grievance.save()

        # 6. Create Status History entry (Audit Trail) [cite: 122]
        StatusHistory.objects.create(
            grievance=grievance,
            status=status,
            remarks=remarks,
            updated_by=user
        )

        # 7. Handle File Upload (Resolution Attachment) [cite: 114, 127]
        if attachment:
            # Check file size (max 10MB per PRD) [cite: 119]
            if attachment.size > 10 * 1024 * 1024:
                raise Exception("File too large. Max size is 10MB.")
                
            GrievanceAttachment.objects.create(
                grievance=grievance,
                file=attachment,
                uploaded_by=user,
                file_type='RESOLUTION' if status == 'RESOLVED' else 'PROCESS'
            )

        return UpdateGrievanceStatus(grievance=grievance)

class Mutation(graphene.ObjectType):
    # Public mutations
    submit_grievance = SubmitGrievance.Field()
    submit_feedback = SubmitFeedback.Field()
    
    # Authenticated mutations
    update_grievance_status = UpdateGrievanceStatus.Field()