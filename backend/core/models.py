from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta
import uuid
from .validators import validate_mobile


# ========== CUSTOM MANAGERS & QUERYSETS ==========

class DepartmentQuerySet(models.QuerySet):
    """Custom QuerySet for Department filtering"""
    def active(self):
        return self.filter(is_active=True)


class DepartmentManager(models.Manager):
    """Custom Manager for Department"""
    def get_queryset(self):
        return DepartmentQuerySet(self.model, using=self._db)
    
    def active(self):
        return self.get_queryset().active()


class UserProfileQuerySet(models.QuerySet):
    """Custom QuerySet for UserProfile filtering"""
    def active(self):
        return self.filter(is_active=True)
    
    def by_role(self, role):
        return self.filter(role=role)
    
    def by_department(self, department):
        return self.filter(department=department)
    
    def admins(self):
        return self.filter(role__in=['SUPER_ADMIN', 'DEPT_HEAD'])
    
    def officers(self):
        return self.filter(role='OFFICER')


class UserProfileManager(models.Manager):
    """Custom Manager for UserProfile"""
    def get_queryset(self):
        # Optimization: select_related user and department to avoid N+1
        return UserProfileQuerySet(self.model, using=self._db).select_related('user', 'department')
    
    def active(self):
        return self.get_queryset().active()
    
    def by_role(self, role):
        return self.get_queryset().by_role(role)
    
    def by_department(self, department):
        return self.get_queryset().by_department(department)
    
    def admins(self):
        return self.get_queryset().admins()
    
    def officers(self):
        return self.get_queryset().officers()


class GrievanceQuerySet(models.QuerySet):
    """Custom QuerySet for Grievance filtering"""
    def pending(self):
        return self.filter(status__in=['SUBMITTED', 'UNDER_REVIEW', 'IN_PROGRESS'])
    
    def resolved(self):
        return self.filter(status__in=['RESOLVED', 'CLOSED'])
    
    def by_department(self, department):
        return self.filter(department=department)
    
    def by_status(self, status):
        return self.filter(status=status)
    
    def assigned_to(self, user):
        return self.filter(assigned_to=user)
    
    def unassigned(self):
        return self.filter(assigned_to__isnull=True)
    
    def overdue(self):
        return self.filter(deadline__lt=timezone.now(), status__in=['SUBMITTED', 'UNDER_REVIEW', 'IN_PROGRESS'])


class GrievanceManager(models.Manager):
    """Custom Manager for Grievance"""
    def get_queryset(self):
        # Optimization: Automatically join related tables to reduce SQL queries
        return GrievanceQuerySet(self.model, using=self._db).select_related('category', 'department', 'assigned_to')
    
    def pending(self):
        return self.get_queryset().pending()
    
    def resolved(self):
        return self.get_queryset().resolved()
    
    def by_department(self, department):
        return self.get_queryset().by_department(department)
    
    def by_status(self, status):
        return self.get_queryset().by_status(status)
    
    def assigned_to(self, user):
        return self.get_queryset().assigned_to(user)
    
    def unassigned(self):
        return self.get_queryset().unassigned()
    
    def overdue(self):
        return self.get_queryset().overdue()


# ========== MODELS ==========

# 1. Department Model
class Department(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True, blank=True)
    description = models.TextField(blank=True)
    short_description = models.CharField(max_length=200, blank=True)
    icon = models.CharField(max_length=50, blank=True, default='building')
    color = models.CharField(max_length=20, default='blue')
    default_resolution_days = models.IntegerField(default=30)
    contact_email = models.EmailField(blank=True)
    contact_phone = models.CharField(max_length=20, blank=True)
    is_active = models.BooleanField(default=True, db_index=True) # Indexed for manager
    display_order = models.IntegerField(default=0, db_index=True) # Indexed for sorting
    created_at = models.DateTimeField(auto_now_add=True)

    objects = DepartmentManager()

    class Meta:
        ordering = ['display_order', 'name']

    def __str__(self):
        return self.name

# 2. Category Model
class Category(models.Model):
    name = models.CharField(max_length=100)
    department = models.ForeignKey(Department, on_delete=models.CASCADE)
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        verbose_name_plural = "Categories"
        ordering = ['department', 'name']

    def __str__(self):
        return f"{self.name} ({self.department.name})"

# 3. User Profile (Extending built-in User)
class UserProfile(models.Model):
    ROLE_CHOICES = [
        ('SUPER_ADMIN', 'Super Admin'),
        ('DEPT_HEAD', 'Department Head'),
        ('OFFICER', 'Officer'),
        ('VIEWER', 'Viewer'),
    ]
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    mobile = models.CharField(max_length=10, validators=[validate_mobile])
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, blank=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, db_index=True) # Indexed for filters
    is_active = models.BooleanField(default=True, db_index=True)

    objects = UserProfileManager()

    class Meta:
        ordering = ['user__username']

    def __str__(self):
        return f"{self.user.username} - {self.role}"

# 4. Grievance Model
class Grievance(models.Model):
    STATUS_CHOICES = [
        ('SUBMITTED', 'Submitted'),
        ('UNDER_REVIEW', 'Under Review'),
        ('IN_PROGRESS', 'In Progress'),
        ('RESOLVED', 'Resolved'),
        ('CLOSED', 'Closed'),
    ]
    
    complaint_id = models.CharField(max_length=20, unique=True, blank=True)
    citizen_name = models.CharField(max_length=100)
    citizen_mobile = models.CharField(max_length=10, validators=[validate_mobile])
    citizen_email = models.EmailField(blank=True, null=True)
    subject = models.CharField(max_length=200)
    description = models.TextField()
    
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True)
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True)
    assigned_to = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='SUBMITTED', db_index=True) # Indexed
    resolution_summary = models.TextField(blank=True, null=True)
    
    submitted_at = models.DateTimeField(auto_now_add=True, db_index=True) # Indexed for sorting
    resolved_at = models.DateTimeField(null=True, blank=True, db_index=True)
    deadline = models.DateTimeField(blank=True, null=True, db_index=True) # Indexed for overdue checks
    
    citizen_rating = models.IntegerField(null=True, blank=True)
    citizen_feedback = models.TextField(blank=True, null=True)
    
    # ============= NEW: FEEDBACK TOKEN FIELD =============
    feedback_token = models.CharField(max_length=100, unique=True, null=True, blank=True, db_index=True)

    objects = GrievanceManager()

    class Meta:
        ordering = ['-submitted_at']

    def save(self, *args, **kwargs):
        if not self.complaint_id:
            unique_str = str(uuid.uuid4().hex[:6]).upper()
            self.complaint_id = f"GRV-{timezone.now().strftime('%Y%m')}-{unique_str}"
        
        if not self.deadline and self.department:
            days = self.department.default_resolution_days
            self.deadline = timezone.now() + timedelta(days=days)

        if self.status == 'RESOLVED' and not self.resolved_at:
            self.resolved_at = timezone.now()
        elif self.status != 'RESOLVED':
            self.resolved_at = None

        super().save(*args, **kwargs)

# 5. Attachments
class GrievanceAttachment(models.Model):
    grievance = models.ForeignKey(Grievance, on_delete=models.CASCADE, related_name='attachments')
    file = models.FileField(upload_to='grievance_attachments/')
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    uploaded_at = models.DateTimeField(auto_now_add=True, db_index=True)
    FILE_TYPE_CHOICES = [
        ('COMPLAINT', 'Original Complaint'),
        ('PROCESS', 'Process/Update Document'),
        ('RESOLUTION', 'Final Resolution Doc'),
    ]
    file_type = models.CharField(max_length=20, choices=FILE_TYPE_CHOICES)

    class Meta:
        ordering = ['-uploaded_at']

    def __str__(self):
        return f"{self.grievance.complaint_id} - {self.file_type}"

# 6. Status History (Audit Trail)
class StatusHistory(models.Model):
    grievance = models.ForeignKey(Grievance, on_delete=models.CASCADE, related_name='history')
    status = models.CharField(max_length=20, db_index=True)
    remarks = models.TextField()
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    updated_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-updated_at']
        verbose_name_plural = "Status Histories"

    def __str__(self):
        return f"{self.grievance.complaint_id} - {self.status} ({self.updated_at.strftime('%Y-%m-%d %H:%M')})"

# 7. Notification Logs
class NotificationLog(models.Model):
    TYPE_CHOICES = [
        ('SMS', 'SMS'),
        ('EMAIL', 'Email'),
        ('WHATSAPP', 'WhatsApp'),  # Added WhatsApp type
    ]
    notification_type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    recipient = models.CharField(max_length=100)
    subject = models.CharField(max_length=200, blank=True)
    message = models.TextField()
    status = models.CharField(max_length=20, db_index=True) # Indexed
    error_message = models.TextField(blank=True, null=True)
    sent_at = models.DateTimeField(auto_now_add=True, db_index=True)
    grievance = models.ForeignKey(Grievance, on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        ordering = ['-sent_at']

    def __str__(self):
        return f"{self.notification_type} - {self.recipient} ({self.status})"
    
class DepartmentService(models.Model):
    department = models.ForeignKey(Department, on_delete=models.CASCADE, related_name='services')
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True, db_index=True)
    display_order = models.IntegerField(default=0, db_index=True)
    
    class Meta:
        ordering = ['display_order', 'title']
    
    def __str__(self):
        return f"{self.department.name} - {self.title}"