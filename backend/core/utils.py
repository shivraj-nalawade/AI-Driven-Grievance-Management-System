"""
Pagination and filtering utilities for grievance management system
Optimized for performance with select_related and caching.
"""
from typing import TypeVar, Generic, List, Dict, Any, Tuple
from django.db.models import QuerySet, Q, Model
from django.utils import timezone
from datetime import timedelta
from django.core.cache import cache

# Added for Week 3 Notifications
import requests
import json
from django.conf import settings
from django.core.mail import EmailMessage, send_mail
from django.template.loader import render_to_string
from django.utils.html import strip_tags
from .models import NotificationLog

from twilio.rest import Client

T = TypeVar('T', bound=Model)


class PaginationParams:
    """Encapsulates pagination parameters"""
    def __init__(self, page: int = 1, per_page: int = 20):
        self.page = max(1, page)  # Ensure page >= 1
        self.per_page = max(1, min(per_page, 100))  # Limit per_page to 100
    
    def get_offset(self) -> int:
        """Calculate the offset for database queries"""
        return (self.page - 1) * self.per_page
    
    def get_limit(self) -> int:
        """Get the limit for database queries"""
        return self.per_page


class PaginatedResult:
    """Result object for paginated queries"""
    def __init__(
        self, 
        results: List[Any],
        total_count: int,
        page: int,
        per_page: int
    ):
        self.results = results
        self.total_count = total_count
        self.page = page
        self.per_page = per_page
        self.total_pages = (total_count + per_page - 1) // per_page
        self.has_next = page < self.total_pages
        self.has_previous = page > 1
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for GraphQL response"""
        return {
            'results': self.results,
            'total_count': self.total_count,
            'page': self.page,
            'total_pages': self.total_pages,
            'has_next': self.has_next,
            'has_previous': self.has_previous,
            'per_page': self.per_page
        }


def paginate_queryset(
    queryset: QuerySet,
    page: int = 1,
    per_page: int = 20
) -> PaginatedResult:
    """
    Paginate a Django QuerySet and return a PaginatedResult object.
    """
    pagination = PaginationParams(page, per_page)
    
    # Efficiently count without fetching rows
    total_count = queryset.count()
    
    offset = pagination.get_offset()
    limit = pagination.get_limit()
    
    # PERFORMANCE OPTIMIZATION: Ensure related fields are fetched in one join
    # before converting the queryset to a list (which hits the DB).
    if hasattr(queryset.model, 'complaint_id'):
        queryset = queryset.select_related('department', 'category', 'assigned_to')
    
    results = list(queryset[offset:offset + limit])
    
    return PaginatedResult(
        results=results,
        total_count=total_count,
        page=pagination.page,
        per_page=pagination.per_page
    )


# ============= GRIEVANCE FILTERING UTILITIES =============

class GrievanceFilterOptions:
    """Encapsulates filtering options for grievances"""
    
    def __init__(self):
        self.status: List[str] = []
        self.category_ids: List[int] = []
        self.department_ids: List[int] = []
        self.assigned_to_id: int = None
        self.search_query: str = None
        self.date_from: timezone.datetime = None
        self.date_to: timezone.datetime = None
        self.include_overdue: bool = False
        self.include_unassigned: bool = False
        self.min_rating: int = None
        self.sort_by: str = '-submitted_at'  # Default sort
    
    def build_filter_q(self) -> Q:
        """Build a Q object from filter options"""
        q = Q()
        
        if self.status:
            q &= Q(status__in=self.status)
        
        if self.category_ids:
            q &= Q(category_id__in=self.category_ids)
        
        if self.department_ids:
            q &= Q(department_id__in=self.department_ids)
        
        if self.assigned_to_id:
            q &= Q(assigned_to_id=self.assigned_to_id)
        
        if self.search_query:
            q &= Q(
                Q(complaint_id__icontains=self.search_query) |
                Q(citizen_name__icontains=self.search_query) |
                Q(subject__icontains=self.search_query) |
                Q(description__icontains=self.search_query)
            )
        
        if self.date_from:
            q &= Q(submitted_at__gte=self.date_from)
        
        if self.date_to:
            date_to_end = self.date_to.replace(hour=23, minute=59, second=59)
            q &= Q(submitted_at__lte=date_to_end)
        
        if self.include_overdue:
            q &= Q(deadline__lt=timezone.now(), status__in=['SUBMITTED', 'UNDER_REVIEW', 'IN_PROGRESS'])
        
        if self.include_unassigned:
            q &= Q(assigned_to__isnull=True)
        
        if self.min_rating is not None:
            q &= Q(citizen_rating__gte=self.min_rating)
        
        return q


def filter_grievances(
    queryset: QuerySet,
    status: List[str] = None,
    category_ids: List[int] = None,
    department_ids: List[int] = None,
    assigned_to_id: int = None,
    search_query: str = None,
    date_from: timezone.datetime = None,
    date_to: timezone.datetime = None,
    include_overdue: bool = False,
    include_unassigned: bool = False,
    min_rating: int = None,
    sort_by: str = '-submitted_at'
) -> QuerySet:
    """
    Apply comprehensive filtering to a grievance queryset.
    Optimized with select_related to prevent N+1 queries.
    """
    filters = GrievanceFilterOptions()
    filters.status = status or []
    filters.category_ids = category_ids or []
    filters.department_ids = department_ids or []
    filters.assigned_to_id = assigned_to_id
    filters.search_query = search_query
    filters.date_from = date_from
    filters.date_to = date_to
    filters.include_overdue = include_overdue
    filters.include_unassigned = include_unassigned
    filters.min_rating = min_rating
    filters.sort_by = sort_by
    
    q = filters.build_filter_q()
    
    # PERFORMANCE OPTIMIZATION: Combine joins in the filter step
    queryset = queryset.filter(q).select_related('department', 'category', 'assigned_to')
    
    if sort_by:
        queryset = queryset.order_by(sort_by)
    
    return queryset


def filter_and_paginate_grievances(
    queryset: QuerySet,
    page: int = 1,
    per_page: int = 20,
    **kwargs
) -> PaginatedResult:
    """Combine filtering and pagination in one operation."""
    filtered_qs = filter_grievances(queryset, **kwargs)
    return paginate_queryset(filtered_qs, page, per_page)


# ============= CONVENIENCE FILTERS =============

def get_dept_head_grievances(
    queryset: QuerySet,
    department_id: int,
    page: int = 1,
    per_page: int = 20,
    status: List[str] = None,
    sort_by: str = '-submitted_at'
) -> PaginatedResult:
    """Get all grievances for a department head"""
    return filter_and_paginate_grievances(
        queryset.filter(department_id=department_id),
        page=page,
        per_page=per_page,
        status=status,
        sort_by=sort_by
    )


def get_officer_grievances(
    queryset: QuerySet,
    officer_id: int,
    page: int = 1,
    per_page: int = 20,
    status: List[str] = None,
    sort_by: str = '-submitted_at'
) -> PaginatedResult:
    """Get all grievances assigned to an officer"""
    return filter_and_paginate_grievances(
        queryset.filter(assigned_to_id=officer_id),
        page=page,
        per_page=per_page,
        status=status,
        sort_by=sort_by
    )


def get_pending_grievances(
    queryset: QuerySet,
    page: int = 1,
    per_page: int = 20
) -> PaginatedResult:
    """Get all pending grievances"""
    pending_statuses = ['SUBMITTED', 'UNDER_REVIEW', 'IN_PROGRESS']
    return filter_and_paginate_grievances(
        queryset,
        page=page,
        per_page=per_page,
        status=pending_statuses,
        sort_by='-submitted_at'
    )


def get_overdue_grievances(
    queryset: QuerySet,
    page: int = 1,
    per_page: int = 20
) -> PaginatedResult:
    """Get all overdue grievances"""
    return filter_and_paginate_grievances(
        queryset,
        page=page,
        per_page=per_page,
        include_overdue=True,
        sort_by='deadline'
    )


def get_unassigned_grievances(
    queryset: QuerySet,
    page: int = 1,
    per_page: int = 20
) -> PaginatedResult:
    """Get all unassigned grievances"""
    return filter_and_paginate_grievances(
        queryset,
        page=page,
        per_page=per_page,
        include_unassigned=True,
        sort_by='-submitted_at'
    )


def get_high_rated_grievances(
    queryset: QuerySet,
    min_rating: int = 4,
    page: int = 1,
    per_page: int = 20
) -> PaginatedResult:
    """Get grievances with high ratings (resolved only)"""
    return filter_and_paginate_grievances(
        queryset.filter(status='CLOSED'),
        page=page,
        per_page=per_page,
        min_rating=min_rating,
        sort_by='-citizen_rating'
    )


# ============= CACHING UTILITIES =============

def get_cached_dashboard_stats(user_id: int) -> Dict[str, int]:
    """
    Fetches dashboard statistics from cache if available.
    Expires in 10 minutes to maintain performance.
    """
    cache_key = f"grievance_stats_user_{user_id}"
    stats = cache.get(cache_key)
    
    if not stats:
        from .models import Grievance
        # Filter stats based on user if they aren't Super Admin
        # This is a generic count placeholder; you can refine logic
        stats = {
            'total': Grievance.objects.count(),
            'resolved': Grievance.objects.filter(status='RESOLVED').count(),
            'pending': Grievance.objects.filter(status__in=['SUBMITTED', 'IN_PROGRESS']).count(),
        }
        cache.set(cache_key, stats, 600)  # 600 seconds = 10 mins
        
    return stats


# ============= NOTIFICATION ENGINE (WEEK 3) =============

# class NotificationService:
#     @staticmethod
#     def send_sms(recipient_mobile: str, message: str, grievance=None):
#         """Sends SMS via MSG91 Flow API"""
#         log = NotificationLog.objects.create(
#             notification_type='SMS',
#             recipient=recipient_mobile,
#             message=message,
#             status='PENDING',
#             grievance=grievance
#         )

#         # To stop MSG91 from sending during local testing, you can comment the block below
#         url = "https://api.msg91.com/api/v5/flow/"
#         payload = {
#             "template_id": settings.MSG91_FLOW_ID,
#             "sender": settings.MSG91_SENDER_ID,
#             "mobiles": f"91{recipient_mobile}",
#             "var": message 
#         }
#         headers = {
#             "authkey": settings.MSG91_AUTH_KEY,
#             "content-type": "application/json"
#         }

#         try:
#             response = requests.post(url, data=json.dumps(payload), headers=headers)
#             if response.status_code == 200:
#                 log.status = 'SENT'
#             else:
#                 log.status = 'FAILED'
#                 log.error_message = response.text
#         except Exception as e:
#             log.status = 'FAILED'
#             log.error_message = str(e)
        
#         log.save()
#         return log.status == 'SENT'

#     @staticmethod
#     def send_email(recipient_email: str, subject: str, message: str, grievance=None):
#         """Sends Email via Gmail SMTP"""
#         log = NotificationLog.objects.create(
#             notification_type='EMAIL',
#             recipient=recipient_email,
#             subject=subject,
#             message=message,
#             status='PENDING',
#             grievance=grievance
#         )

#         try:
#             # Using EmailMessage for better header control
#             email = EmailMessage(
#                 subject=subject,
#                 body=message,
#                 from_email=settings.DEFAULT_FROM_EMAIL,
#                 to=[recipient_email],
#             )
#             email.send(fail_silently=False)
#             log.status = 'SENT'
#         except Exception as e:
#             log.status = 'FAILED'
#             log.error_message = str(e)
#             print(f"SMTP Error: {e}") # Debugging in console
        
#         log.save()
#         return log.status == 'SENT'
    
#     # ============= NEW: HTML EMAIL METHOD =============
#     @staticmethod
#     def send_html_email(recipient_email: str, subject: str, template_name: str, grievance=None, context=None):
#         """
#         Send HTML email using Django templates with dynamic data extraction.
#         """
#         if context is None:
#             context = {}
    
#         # Extract data from grievance object automatically
#         if grievance:
#             context.update({
#                 'complaint_id': grievance.complaint_id,
#                 'citizen_name': grievance.citizen_name,
#                 'subject': grievance.subject,
#                 'department': grievance.department.name if grievance.department else 'General',
#                 'submitted_at': grievance.submitted_at,
#                 'deadline': grievance.deadline,
#                 'status': grievance.status,
#                 'resolved_at': grievance.resolved_at,
#                 'resolution_summary': grievance.resolution_summary,
#                 'assigned_officer': grievance.assigned_to.get_full_name() if grievance.assigned_to else None,
#                 'category': grievance.category.name if grievance.category else 'General',
#                 'feedback_token': getattr(grievance, 'feedback_token', None),
#                 'tracking_url': f"{getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')}/track/{grievance.complaint_id}",
#             })
        
#         # Add status history for timeline (for status_update template)
#             if template_name == 'status_update':
#                 history = grievance.history.all().order_by('-updated_at')[:5]
#                 status_history = []
#                 for h in history:
#                     status_history.append({
#                         'status': h.status,
#                         'status_display': dict(grievance.STATUS_CHOICES).get(h.status, h.status),
#                         'remarks': h.remarks,
#                         'updated_at': h.updated_at
#                     })
#                 context['status_history'] = status_history
#                 context['status_display'] = dict(grievance.STATUS_CHOICES).get(grievance.status, grievance.status)
        
#         # Add common context
#         context.update({
#             'year': timezone.now().year,
#             'support_email': getattr(settings, 'SUPPORT_EMAIL', 'support@example.com'),
#             'system_name': getattr(settings, 'SYSTEM_NAME', 'Grievance Management System'),
#             'portal_url': getattr(settings, 'FRONTEND_URL', 'http://localhost:5173'),
#             'auto_close_days': getattr(settings, 'GRIEVANCE_AUTO_CLOSE_DAYS', 30),
#         })
        
#         # Render HTML template
#         html_template_name = f'emails/{template_name}.html'
#         try:
#             html_content = render_to_string(html_template_name, context)
#             plain_message = strip_tags(html_content)
#         except Exception as e:
#             print(f"Template error: {e}")
#             html_content = context.get('message', 'Thank you for using our service.')
#             plain_message = html_content
        
#         # Log and send email
#         log = NotificationLog.objects.create(
#             notification_type='EMAIL',
#             recipient=recipient_email,
#             subject=subject,
#             message=plain_message[:1000],
#             status='PENDING',
#             grievance=grievance
#         )
        
#         try:
#             email = EmailMessage(
#                 subject=subject,
#                 body=html_content,
#                 from_email=settings.DEFAULT_FROM_EMAIL,
#                 to=[recipient_email],
#             )
#             email.content_subtype = 'html'
#             email.send(fail_silently=False)
#             log.status = 'SENT'
#         except Exception as e:
#             log.status = 'FAILED'
#             log.error_message = str(e)
#             print(f"HTML Email Error: {e}")
        
#         log.save()
#         return log.status == 'SENT'
    
#     @staticmethod
#     def send_whatsapp(recipient_mobile: str, grievance=None):
#         """Sends WhatsApp message via Meta Cloud API using 'hello_world' template"""
        
#         # CLEANER: Meta wants exactly '91' + '10-digit-number'
#         # This removes any '+', '-', or extra '91' if already present
#         clean_number = str(recipient_mobile).replace('+', '').strip()
#         if not clean_number.startswith('91'):
#             clean_number = f"91{clean_number}"
        
#         # If the number is now 9191..., fix it
#         if clean_number.startswith('9191'):
#             clean_number = clean_number[2:]

#         log = NotificationLog.objects.create(
#             notification_type='WHATSAPP',
#             recipient=clean_number,
#             message="Meta: hello_world template",
#             status='PENDING',
#             grievance=grievance
#         )

#         url = f"https://graph.facebook.com/{settings.WHATSAPP_VERSION}/{settings.WHATSAPP_PHONE_ID}/messages"
#         headers = {
#             "Authorization": f"Bearer {settings.WHATSAPP_ACCESS_TOKEN}",
#             "Content-Type": "application/json"
#         }
        
#         payload = {
#             "messaging_product": "whatsapp",
#             "to": clean_number,
#             "type": "template",
#             "template": {
#                 "name": "hello_world",
#                 "language": {"code": "en_US"}
#             }
#         }

#         try:
#             print(f"DEBUG: Attempting WhatsApp to {clean_number}...") # Watch Celery Term
#             response = requests.post(url, headers=headers, json=payload, timeout=10)
            
#             if response.status_code == 200:
#                 log.status = 'SENT'
#                 print("DEBUG: WhatsApp Success!")
#             else:
#                 log.status = 'FAILED'
#                 log.error_message = response.text
#                 print(f"DEBUG: WhatsApp Failed: {response.text}")
#         except Exception as e:
#             log.status = 'FAILED'
#             log.error_message = str(e)
#             print(f"DEBUG: WhatsApp Exception: {str(e)}")
        
#         log.save()
#         return log.status == 'SENT'



class NotificationService:
    @staticmethod
    def send_sms(recipient_mobile: str, message: str, grievance=None):
        """Sends SMS via Twilio API (Swapped cleanly from MSG91)"""
        # 1. Maintain tracking log generation
        log = NotificationLog.objects.create(
            notification_type='SMS',
            recipient=recipient_mobile,
            message=message,
            status='PENDING',
            grievance=grievance
        )

        # 2. Format mobile string automatically to standard E.164 (+91...) for Twilio
        clean_number = str(recipient_mobile).strip().replace(' ', '')
        if not clean_number.startswith('+'):
            if clean_number.startswith('91') and len(clean_number) > 10:
                clean_number = f"+{clean_number}"
            else:
                clean_number = f"+91{clean_number}"

        try:
            # 3. Fire message execution via Twilio Client wrapper
            client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
            
            response = client.messages.create(
                body=message,
                from_=settings.TWILIO_PHONE_NUMBER,
                to=clean_number
            )
            
            log.status = 'SENT'
            print(f"DEBUG: Twilio SMS dispatch success! SID Reference: {response.sid}")
            
        except Exception as e:
            log.status = 'FAILED'
            log.error_message = str(e)
            print(f"DEBUG: Twilio dispatch error encountered: {str(e)}")
        
        log.save()
        return log.status == 'SENT'

    @staticmethod
    def send_email(recipient_email: str, subject: str, message: str, grievance=None):
        """Sends Email via Gmail SMTP"""
        if not getattr(settings, 'EMAIL_ENABLED', True):
            return False
        log = NotificationLog.objects.create(
            notification_type='EMAIL',
            recipient=recipient_email,
            subject=subject,
            message=message,
            status='PENDING',
            grievance=grievance
        )

        try:
            # Using EmailMessage for better header control
            email = EmailMessage(
                subject=subject,
                body=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                to=[recipient_email],
            )
            email.send(fail_silently=False)
            log.status = 'SENT'
        except Exception as e:
            log.status = 'FAILED'
            log.error_message = str(e)
            print(f"SMTP Error: {e}") # Debugging in console
        
        log.save()
        return log.status == 'SENT'
    
    # ============= HTML EMAIL METHOD =============
    @staticmethod
    def send_html_email(recipient_email: str, subject: str, template_name: str, grievance=None, context=None):
        """
        Send HTML email using Django templates with dynamic data extraction.
        """
        if not getattr(settings, 'EMAIL_ENABLED', True):
            return False
        if context is None:
            context = {}
    
        # Extract data from grievance object automatically
        if grievance:
            context.update({
                'complaint_id': grievance.complaint_id,
                'citizen_name': grievance.citizen_name,
                'subject': grievance.subject,
                'department': grievance.department.name if grievance.department else 'General',
                'submitted_at': grievance.submitted_at,
                'deadline': grievance.deadline,
                'status': grievance.status,
                'resolved_at': grievance.resolved_at,
                'resolution_summary': grievance.resolution_summary,
                'assigned_officer': grievance.assigned_to.get_full_name() if grievance.assigned_to else None,
                'category': grievance.category.name if grievance.category else 'General',
                'feedback_token': getattr(grievance, 'feedback_token', None),
                'tracking_url': f"{getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')}/track/{grievance.complaint_id}",
            })
        
        # Add status history for timeline (for status_update template)
            if template_name == 'status_update':
                history = grievance.history.all().order_by('-updated_at')[:5]
                status_history = []
                for h in history:
                    status_history.append({
                        'status': h.status,
                        'status_display': dict(grievance.STATUS_CHOICES).get(h.status, h.status),
                        'remarks': h.remarks,
                        'updated_at': h.updated_at
                    })
                context['status_history'] = status_history
                context['status_display'] = dict(grievance.STATUS_CHOICES).get(grievance.status, grievance.status)
        
        # Add common context
        context.update({
            'year': timezone.now().year,
            'support_email': getattr(settings, 'SUPPORT_EMAIL', 'support@example.com'),
            'system_name': getattr(settings, 'SYSTEM_NAME', 'Grievance Management System'),
            'portal_url': getattr(settings, 'FRONTEND_URL', 'http://localhost:5173'),
            'auto_close_days': getattr(settings, 'GRIEVANCE_AUTO_CLOSE_DAYS', 30),
        })
        
        # Render HTML template
        html_template_name = f'emails/{template_name}.html'
        try:
            html_content = render_to_string(html_template_name, context)
            plain_message = strip_tags(html_content)
        except Exception as e:
            print(f"Template error: {e}")
            html_content = context.get('message', 'Thank you for using our service.')
            plain_message = html_content
        
        # Log and send email
        log = NotificationLog.objects.create(
            notification_type='EMAIL',
            recipient=recipient_email,
            subject=subject,
            message=plain_message[:1000],
            status='PENDING',
            grievance=grievance
        )
        
        try:
            email = EmailMessage(
                subject=subject,
                body=html_content,
                from_email=settings.DEFAULT_FROM_EMAIL,
                to=[recipient_email],
            )
            email.content_subtype = 'html'
            email.send(fail_silently=False)
            log.status = 'SENT'
        except Exception as e:
            log.status = 'FAILED'
            log.error_message = str(e)
            print(f"HTML Email Error: {e}")
        
        log.save()
        return log.status == 'SENT'
    
    @staticmethod
    def send_whatsapp(recipient_mobile: str, message: str, grievance=None):
        """Sends WhatsApp message via Twilio Sandbox API with dynamic text"""
        log = NotificationLog.objects.create(
            notification_type='WHATSAPP',
            recipient=recipient_mobile,
            message=message,
            status='PENDING',
            grievance=grievance
        )

        # Format number to standard E.164 (+91...)
        clean_number = str(recipient_mobile).strip().replace(' ', '').replace('+', '')
        if not clean_number.startswith('91'):
            clean_number = f"91{clean_number}"
        full_number = f"+{clean_number}"

        try:
            # Initialize Twilio Client
            client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
            
            # Twilio requires 'whatsapp:' identifier wrappers
            response = client.messages.create(
                body=message,
                from_='whatsapp:+14155238886',  # Twilio Global Sandbox Number
                to=f'whatsapp:{full_number}'
            )
            
            log.status = 'SENT'
            print("DEBUG: Twilio WhatsApp Success!")
        except Exception as e:
            log.status = 'FAILED'
            log.error_message = str(e)
            print(f"DEBUG: Twilio WhatsApp Exception: {str(e)}")
        
        log.save()
        return log.status == 'SENT'