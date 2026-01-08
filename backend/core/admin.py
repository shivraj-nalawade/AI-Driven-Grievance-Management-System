from django.contrib import admin
from .models import (
    Department, Category, UserProfile, Grievance, 
    GrievanceAttachment, StatusHistory, NotificationLog
)

# 1. Department
@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    # 'code' was removed from models, so we remove it here
    list_display = ('name', 'default_resolution_days', 'is_active')
    search_fields = ('name',)

# 2. Category
@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    # 'sla_hours' was removed from models, so we remove it here
    list_display = ('name', 'department', 'is_active')
    list_filter = ('department',)

# 3. User Profile
@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'department', 'mobile')
    list_filter = ('role', 'department')

# 4. Grievance
@admin.register(Grievance)
class GrievanceAdmin(admin.ModelAdmin):
    # Changed 'title' to 'subject' to match models.py
    list_display = ('complaint_id', 'subject', 'citizen_name', 'status', 'department', 'deadline')
    list_filter = ('status', 'department', 'category')
    search_fields = ('complaint_id', 'citizen_mobile', 'citizen_email')
    readonly_fields = ('complaint_id', 'submitted_at', 'deadline')

# 5. Other Models
admin.site.register(GrievanceAttachment)
admin.site.register(StatusHistory)
admin.site.register(NotificationLog)