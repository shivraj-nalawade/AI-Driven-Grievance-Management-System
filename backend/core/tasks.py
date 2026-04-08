from celery import shared_task
from .utils import NotificationService
from .models import Grievance

@shared_task
def send_registration_notifications_task(grievance_id):
    """
    Background task to send initial registration SMS and Email.
    """
    try:
        grievance = Grievance.objects.get(id=grievance_id)
        
        # 1. Send SMS
        sms_msg = f"Grievance Registered. ID: {grievance.complaint_id}. We will resolve it soon. -GrievanceFlow"
        NotificationService.send_sms(grievance.citizen_mobile, sms_msg, grievance=grievance)
        
        # 2. Send Email if available
        if grievance.citizen_email:
            subject = f"Grievance Registered: {grievance.complaint_id}"
            NotificationService.send_email(grievance.citizen_email, subject, sms_msg, grievance=grievance)
            
        return f"Notifications sent for {grievance.complaint_id}"
    except Grievance.DoesNotExist:
        return "Grievance not found"

@shared_task
def send_status_update_notification_task(grievance_id, status, remarks):
    """
    Background task for status updates.
    """
    try:
        grievance = Grievance.objects.get(id=grievance_id)
        update_msg = f"Grievance {grievance.complaint_id} status updated to: {status}. Remarks: {remarks}"
        
        NotificationService.send_sms(grievance.citizen_mobile, update_msg, grievance=grievance)
        return f"Status update sent for {grievance.complaint_id}"
    except Exception as e:
        return str(e)