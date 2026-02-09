# backend/core/permissions.py
from functools import wraps
from django.core.exceptions import PermissionDenied

def login_required(func):
    """Custom login decorator that checks authentication"""
    @wraps(func)
    def wrapper(cls, root, info, **kwargs):
        if not info.context.user.is_authenticated:
            raise PermissionDenied("Authentication required")
        return func(cls, root, info, **kwargs)
    return wrapper

def officer_required(func):
    """Decorator to ensure user is an officer"""
    @wraps(func)
    @login_required
    def wrapper(cls, root, info, **kwargs):
        from .models import UserProfile
        user = info.context.user
        
        try:
            profile = UserProfile.objects.get(user=user)
            if profile.role not in ['OFFICER', 'DEPT_HEAD', 'SUPER_ADMIN']:
                raise PermissionDenied("Officer access required")
        except UserProfile.DoesNotExist:
            raise PermissionDenied("User profile not found")
        
        return func(cls, root, info, **kwargs)
    return wrapper

def department_head_required(func):
    """Decorator to ensure user is a department head"""
    @wraps(func)
    @login_required
    def wrapper(cls, root, info, **kwargs):
        from .models import UserProfile
        user = info.context.user
        
        try:
            profile = UserProfile.objects.get(user=user)
            if profile.role not in ['DEPT_HEAD', 'SUPER_ADMIN']:
                raise PermissionDenied("Department head access required")
        except UserProfile.DoesNotExist:
            raise PermissionDenied("User profile not found")
        
        return func(cls, root, info, **kwargs)
    return wrapper

def super_admin_required(func):
    """Decorator to ensure user is a super admin"""
    @wraps(func)
    @login_required
    def wrapper(cls, root, info, **kwargs):
        from .models import UserProfile
        user = info.context.user
        
        try:
            profile = UserProfile.objects.get(user=user)
            if profile.role != 'SUPER_ADMIN':
                raise PermissionDenied("Super admin access required")
        except UserProfile.DoesNotExist:
            raise PermissionDenied("User profile not found")
        
        return func(cls, root, info, **kwargs)
    return wrapper