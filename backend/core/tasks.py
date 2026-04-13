from celery import shared_task
from .utils import NotificationService
from .models import Grievance

@shared_task
def send_registration_notifications_task(grievance_id):
    try:
        grievance = Grievance.objects.get(id=grievance_id)
        
        # 1. Trigger Email
        if grievance.citizen_email:
            NotificationService.send_email(
                grievance.citizen_email, 
                f"Registered: {grievance.complaint_id}",
                f"Your grievance {grievance.complaint_id} is received.",
                grievance=grievance
            )
        
        # 2. Trigger WhatsApp (CRITICAL: Mobile comes from the grievance object)
        if grievance.citizen_mobile:
            NotificationService.send_whatsapp(
                grievance.citizen_mobile, 
                grievance=grievance
            )
            
        return f"All notifications (Email/WA) processed for {grievance.complaint_id}"
        
    except Exception as e:
        print(f"TASK ERROR: {str(e)}")
        return str(e)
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