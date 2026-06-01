from celery import shared_task
from .utils import NotificationService
from .models import Grievance, NotificationLog
from django.utils import timezone
from datetime import timedelta
import uuid
from django.conf import settings
from django.core.mail import EmailMessage
from django.template.loader import render_to_string
from django.utils.html import strip_tags

@shared_task
def send_registration_notifications_task(grievance_id):
    try:
        grievance = Grievance.objects.get(id=grievance_id)
        
        # 1. Trigger Email (HTML version now)
        if grievance.citizen_email:
            NotificationService.send_html_email(
                grievance.citizen_email, 
                f"Grievance Registered: {grievance.complaint_id}",
                "registration",
                grievance=grievance,
                context={
                    'grievance': grievance,
                    'complaint_id': grievance.complaint_id,
                    'citizen_name': grievance.citizen_name,
                    'subject': grievance.subject,
                    'submitted_at': grievance.submitted_at,
                    'deadline': grievance.deadline,
                    'department': grievance.department.name if grievance.department else 'N/A'
                }
            )
        
        # Define uniform registration text message string
        reg_msg = f"Grievance Flow: Your complaint has been registered. ID: {grievance.complaint_id}. Status: SUBMITTED."

        # 2. Trigger WhatsApp (Passes uniform message string dynamically)
        if grievance.citizen_mobile:
            NotificationService.send_whatsapp(
                grievance.citizen_mobile, 
                message=reg_msg,
                grievance=grievance
            )
            
        # 3. Trigger Twilio SMS on Initial Registration
        if grievance.citizen_mobile:
            NotificationService.send_sms(grievance.citizen_mobile, reg_msg, grievance=grievance)
            
        return f"All notifications (Email/WA/SMS) processed for {grievance.complaint_id}"
    
    except Exception as e:
        print(f"TASK ERROR: {str(e)}")
        return str(e)

@shared_task
def send_status_update_notification_task(grievance_id, status, remarks):
    """
    Background task for status updates. Sends both SMS and WhatsApp synchronously.
    """
    try:
        grievance = Grievance.objects.get(id=grievance_id)
        update_msg = f"Grievance {grievance.complaint_id} status updated to: {status}. Remarks: {remarks}"
        
        # Send HTML email for status update
        if grievance.citizen_email:
            NotificationService.send_html_email(
                grievance.citizen_email,
                f"Grievance Update: {grievance.complaint_id} - {status}",
                "status_update",
                grievance=grievance,
                context={
                    'grievance': grievance,
                    'complaint_id': grievance.complaint_id,
                    'citizen_name': grievance.citizen_name,
                    'status': status,
                    'remarks': remarks,
                    'updated_at': timezone.now(),
                    'department': grievance.department.name if grievance.department else 'N/A'
                }
            )
        
        # 📱 1. Dispatch SMS Notification Pipeline
        NotificationService.send_sms(grievance.citizen_mobile, update_msg, grievance=grievance)
        
        # 🟢 2. Dispatch WhatsApp Notification Pipeline (ADDED FOR TRACKING)
        if grievance.citizen_mobile:
            NotificationService.send_whatsapp(grievance.citizen_mobile, message=update_msg, grievance=grievance)

        return f"Status update completely dispatched via SMS and WhatsApp for {grievance.complaint_id}"
    except Exception as e:
        return str(e)

# ============= NEW TASK: AUTO CLOSURE WITH FEEDBACK TOKEN =============

@shared_task
def auto_closure_task():
    """
    Automatically closes grievances older than configured days (default 30)
    and generates unique feedback tokens for each closed grievance.
    """
    from .models import Grievance
    
    # Get auto-closure days from settings (default 30)
    auto_close_days = getattr(settings, 'GRIEVANCE_AUTO_CLOSE_DAYS', 30)
    cutoff_date = timezone.now() - timedelta(days=auto_close_days)
    
    # Find grievances that:
    # 1. Are RESOLVED (waiting for feedback)
    # 2. Were resolved before cutoff date
    # 3. Are not already CLOSED
    grievances_to_close = Grievance.objects.filter(
        status='RESOLVED',
        resolved_at__lte=cutoff_date
    ).exclude(status='CLOSED')
    
    closed_count = 0
    for grievance in grievances_to_close:
        # Generate unique feedback token if not already present
        if not hasattr(grievance, 'feedback_token') or not grievance.feedback_token:
            feedback_token = generate_feedback_token(grievance)
            grievance.feedback_token = feedback_token
        
        # Change status to CLOSED
        grievance.status = 'CLOSED'
        grievance.save()
        
        # Send closure notification with feedback link
        if grievance.citizen_email:
            feedback_link = f"{getattr(settings, 'FRONTEND_URL', 'http://localhost:8000')}/feedback/{grievance.feedback_token}"
            
            NotificationService.send_html_email(
                grievance.citizen_email,
                f"Grievance Closed: {grievance.complaint_id} - Please Share Your Feedback",
                "auto_closure",
                grievance=grievance,
                context={
                    'grievance': grievance,
                    'complaint_id': grievance.complaint_id,
                    'citizen_name': grievance.citizen_name,
                    'feedback_link': feedback_link,
                    'feedback_token': grievance.feedback_token,
                    'closed_at': timezone.now(),
                    'auto_close_days': auto_close_days
                }
            )
        
        closed_count += 1
    
    return f"Auto-closed {closed_count} grievances and generated feedback tokens"

def generate_feedback_token(grievance):
    """
    Generate a unique token for grievance feedback.
    Format: FB-{complaint_id}-{uuid4_short}
    """
    unique_suffix = str(uuid.uuid4().hex[:8]).upper()
    token = f"FB-{grievance.complaint_id}-{unique_suffix}"
    return token

# Optional: Task to send feedback reminder
@shared_task
def send_feedback_reminder_task(grievance_id):
    """
    Send reminder to citizen to provide feedback for closed grievance.
    """
    try:
        grievance = Grievance.objects.get(id=grievance_id, status='CLOSED')
        
        if grievance.feedback_token and not grievance.citizen_rating:
            feedback_link = f"{getattr(settings, 'FRONTEND_URL', 'http://localhost:8000')}/feedback/{grievance.feedback_token}"
            
            NotificationService.send_html_email(
                grievance.citizen_email,
                f"Reminder: Share Feedback for {grievance.complaint_id}",
                "feedback_reminder",
                grievance=grievance,
                context={
                    'grievance': grievance,
                    'feedback_link': feedback_link,
                    'citizen_name': grievance.citizen_name
                }
            )
        
        return f"Feedback reminder sent for {grievance.complaint_id}"
    except Exception as e:
        return str(e)