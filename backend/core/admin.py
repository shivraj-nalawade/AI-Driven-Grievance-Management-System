from django.contrib import admin
from django.http import HttpResponseForbidden
from django.utils.html import format_html
from .models import (
    Department, Category, UserProfile, Grievance, 
    GrievanceAttachment, StatusHistory, NotificationLog
)
from .permissions import has_role, get_user_role, can_manage_department


# ========== ADMIN FILTERS ==========

class ActiveFilter(admin.SimpleListFilter):
    """Filter for active/inactive items"""
    title = 'Status'
    parameter_name = 'is_active'

    def lookups(self, request, model_admin):
        return (
            ('1', 'Active'),
            ('0', 'Inactive'),
        )

    def queryset(self, request, queryset):
        if self.value() == '1':
            return queryset.filter(is_active=True)
        if self.value() == '0':
            return queryset.filter(is_active=False)
        return queryset


class DepartmentFilter(admin.SimpleListFilter):
    """Filter grievances by department"""
    title = 'Department'
    parameter_name = 'department'

    def lookups(self, request, model_admin):
        departments = Department.objects.all()
        return [(d.id, d.name) for d in departments]

    def queryset(self, request, queryset):
        if self.value():
            return queryset.filter(department__id=self.value())
        return queryset


# ========== ADMIN CLASSES ==========

# 1. Department
@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ('name', 'default_resolution_days', 'status_badge', 'created_at')
    list_filter = (ActiveFilter,)
    search_fields = ('name', 'description')
    readonly_fields = ('created_at',)
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'description')
        }),
        ('Configuration', {
            'fields': ('default_resolution_days', 'is_active')
        }),
        ('Metadata', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )

    def status_badge(self, obj):
        """Display status as a colored badge"""
        color = 'green' if obj.is_active else 'red'
        status = 'Active' if obj.is_active else 'Inactive'
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            status
        )
    status_badge.short_description = 'Status'

    def has_delete_permission(self, request, obj=None):
        """Only SUPER_ADMIN can delete departments"""
        return has_role(request.user, 'SUPER_ADMIN')

    def get_queryset(self, request):
        """Filter departments based on user role"""
        qs = super().get_queryset(request)
        if has_role(request.user, 'SUPER_ADMIN'):
            return qs
        if has_role(request.user, 'DEPT_HEAD'):
            profile = request.user.userprofile
            return qs.filter(id=profile.department.id)
        return qs.none()


# 2. Category
@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'department', 'status_badge')
    list_filter = ('department', ActiveFilter)
    search_fields = ('name',)
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'department', 'is_active')
        }),
    )

    def status_badge(self, obj):
        color = 'green' if obj.is_active else 'red'
        status = 'Active' if obj.is_active else 'Inactive'
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            status
        )
    status_badge.short_description = 'Status'

    def has_delete_permission(self, request, obj=None):
        return has_role(request.user, 'SUPER_ADMIN')

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if has_role(request.user, 'SUPER_ADMIN'):
            return qs
        if has_role(request.user, 'DEPT_HEAD'):
            profile = request.user.userprofile
            return qs.filter(department=profile.department)
        return qs.none()


# 3. User Profile
@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role_badge', 'department', 'mobile', 'status_badge')
    list_filter = ('role', 'department', ActiveFilter)
    search_fields = ('user__username', 'user__email', 'mobile')
    readonly_fields = ('user', 'user_email', 'user_last_login')
    fieldsets = (
        ('User Information', {
            'fields': ('user', 'user_email', 'user_last_login')
        }),
        ('Profile Details', {
            'fields': ('mobile', 'role', 'department', 'is_active')
        }),
    )

    def user_email(self, obj):
        return obj.user.email
    user_email.short_description = 'Email'

    def user_last_login(self, obj):
        return obj.user.last_login
    user_last_login.short_description = 'Last Login'

    def role_badge(self, obj):
        colors = {
            'SUPER_ADMIN': 'red',
            'DEPT_HEAD': 'orange',
            'OFFICER': 'blue',
            'VIEWER': 'gray',
        }
        color = colors.get(obj.role, 'gray')
        return format_html(
            '<span style="color: white; background-color: {}; padding: 3px 8px; border-radius: 3px; font-weight: bold;">{}</span>',
            color,
            obj.get_role_display()
        )
    role_badge.short_description = 'Role'

    def status_badge(self, obj):
        color = 'green' if obj.is_active else 'red'
        status = 'Active' if obj.is_active else 'Inactive'
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            status
        )
    status_badge.short_description = 'Status'

    def has_delete_permission(self, request, obj=None):
        return has_role(request.user, 'SUPER_ADMIN')

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if has_role(request.user, 'SUPER_ADMIN'):
            return qs
        if has_role(request.user, 'DEPT_HEAD'):
            profile = request.user.userprofile
            return qs.filter(department=profile.department)
        return qs.filter(user=request.user)


# 4. Grievance
@admin.register(Grievance)
class GrievanceAdmin(admin.ModelAdmin):
    list_display = ('complaint_id', 'subject', 'citizen_name', 'status_badge', 'department', 'deadline_badge', 'assigned_to')
    list_filter = ('status', DepartmentFilter, 'category', 'submitted_at')
    search_fields = ('complaint_id', 'citizen_mobile', 'citizen_email', 'subject')
    readonly_fields = ('complaint_id', 'submitted_at', 'deadline', 'grievance_info')
    fieldsets = (
        ('Complaint Information', {
            'fields': ('complaint_id', 'subject', 'description', 'grievance_info')
        }),
        ('Citizen Details', {
            'fields': ('citizen_name', 'citizen_mobile', 'citizen_email')
        }),
        ('Assignment', {
            'fields': ('category', 'department', 'assigned_to', 'status')
        }),
        ('Resolution', {
            'fields': ('resolution_summary', 'resolved_at', 'deadline')
        }),
        ('Feedback', {
            'fields': ('citizen_rating', 'citizen_feedback')
        }),
        ('Metadata', {
            'fields': ('submitted_at',),
            'classes': ('collapse',)
        }),
    )

    def grievance_info(self, obj):
        """Display complaint info summary"""
        days_pending = (timezone.now() - obj.submitted_at).days
        return format_html(
            '<strong>Status:</strong> {}<br/><strong>Days Pending:</strong> {}<br/><strong>Submitted:</strong> {}',
            obj.get_status_display(),
            days_pending,
            obj.submitted_at.strftime('%Y-%m-%d %H:%M')
        )
    grievance_info.short_description = 'Grievance Summary'

    def status_badge(self, obj):
        colors = {
            'SUBMITTED': 'purple',
            'UNDER_REVIEW': 'blue',
            'IN_PROGRESS': 'orange',
            'RESOLVED': 'green',
            'CLOSED': 'gray',
        }
        color = colors.get(obj.status, 'gray')
        return format_html(
            '<span style="color: white; background-color: {}; padding: 3px 8px; border-radius: 3px; font-weight: bold;">{}</span>',
            color,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'

    def deadline_badge(self, obj):
        from django.utils import timezone
        if not obj.deadline:
            return format_html('<span style="color: gray;">No deadline</span>')
        
        if obj.deadline < timezone.now() and obj.status not in ['RESOLVED', 'CLOSED']:
            return format_html(
                '<span style="color: red; font-weight: bold;">OVERDUE</span>'
            )
        
        days_left = (obj.deadline - timezone.now()).days
        color = 'orange' if days_left <= 5 else 'green'
        return format_html(
            '<span style="color: {};">{} days</span>',
            color,
            max(0, days_left)
        )
    deadline_badge.short_description = 'Deadline'

    def has_delete_permission(self, request, obj=None):
        return has_role(request.user, 'SUPER_ADMIN')

    def has_add_permission(self, request):
        return has_role(request.user, 'SUPER_ADMIN', 'DEPT_HEAD')

    def get_queryset(self, request):
        """Filter grievances based on user role"""
        from .models import Grievance
        qs = Grievance.objects.all()
        
        if has_role(request.user, 'SUPER_ADMIN'):
            return qs
        
        if has_role(request.user, 'DEPT_HEAD'):
            profile = request.user.userprofile
            return qs.filter(department=profile.department)
        
        if has_role(request.user, 'OFFICER'):
            return qs.filter(assigned_to=request.user)
        
        return qs.none()

    def save_model(self, request, obj, form, change):
        """Auto-assign grievance to department head if not assigned"""
        super().save_model(request, obj, form, change)


# 5. Other Models (with basic permissions)
@admin.register(GrievanceAttachment)
class GrievanceAttachmentAdmin(admin.ModelAdmin):
    list_display = ('grievance', 'file_type', 'uploaded_by', 'uploaded_at')
    list_filter = ('file_type', 'uploaded_at')
    search_fields = ('grievance__complaint_id',)
    readonly_fields = ('uploaded_at', 'uploaded_by')

    def has_add_permission(self, request):
        return has_role(request.user, 'SUPER_ADMIN', 'DEPT_HEAD', 'OFFICER')

    def has_delete_permission(self, request, obj=None):
        return has_role(request.user, 'SUPER_ADMIN')


@admin.register(StatusHistory)
class StatusHistoryAdmin(admin.ModelAdmin):
    list_display = ('grievance', 'status', 'updated_by', 'updated_at')
    list_filter = ('status', 'updated_at')
    search_fields = ('grievance__complaint_id', 'remarks')
    readonly_fields = ('updated_at', 'updated_by', 'grievance', 'status', 'remarks')

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(NotificationLog)
class NotificationLogAdmin(admin.ModelAdmin):
    list_display = ('notification_type', 'recipient', 'status', 'sent_at')
    list_filter = ('notification_type', 'status', 'sent_at')
    search_fields = ('recipient', 'message')
    readonly_fields = ('sent_at', 'notification_type', 'recipient', 'message', 'status', 'error_message')

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


# Import timezone for deadline_badge function
from django.utils import timezone