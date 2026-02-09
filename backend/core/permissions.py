"""
Role-based permissions system for GrievanceFlow

This module provides utilities for checking user permissions based on roles,
with decorators and helper functions for view-level access control.
"""

from functools import wraps
from django.http import HttpResponseForbidden
from django.core.exceptions import PermissionDenied
from .models import UserProfile


# ========== ROLE DEFINITIONS ==========

ROLE_HIERARCHY = {
    'SUPER_ADMIN': 4,
    'DEPT_HEAD': 3,
    'OFFICER': 2,
    'VIEWER': 1,
}

ROLE_PERMISSIONS = {
    'SUPER_ADMIN': [
        'view_all_grievances',
        'view_all_users',
        'manage_all_departments',
        'manage_permissions',
        'assign_grievances',
        'update_any_grievance',
        'delete_grievance',
        'view_reports',
        'manage_categories',
    ],
    'DEPT_HEAD': [
        'view_department_grievances',
        'view_department_users',
        'manage_department',
        'assign_grievances',
        'update_grievance',
        'view_reports',
    ],
    'OFFICER': [
        'view_assigned_grievances',
        'update_assigned_grievance',
        'view_own_profile',
    ],
    'VIEWER': [
        'view_public_grievances',
    ],
}


# ========== HELPER FUNCTIONS ==========

def get_user_profile(user):
    """Get UserProfile for a user, return None if doesn't exist"""
    try:
        return user.userprofile
    except UserProfile.DoesNotExist:
        return None


def get_user_role(user):
    """Get the role of a user"""
    profile = get_user_profile(user)
    return profile.role if profile else None


def has_permission(user, permission):
    """
    Check if user has a specific permission based on their role.
    
    Args:
        user: Django User object
        permission: Permission string (e.g., 'view_all_grievances')
    
    Returns:
        Boolean indicating if user has permission
    """
    if not user or not user.is_authenticated:
        return False
    
    if user.is_superuser:
        return True
    
    role = get_user_role(user)
    if not role:
        return False
    
    return permission in ROLE_PERMISSIONS.get(role, [])


def has_role(user, *roles):
    """
    Check if user has any of the specified roles.
    
    Args:
        user: Django User object
        *roles: Variable length role list (e.g., 'SUPER_ADMIN', 'DEPT_HEAD')
    
    Returns:
        Boolean indicating if user has one of the roles
    """
    if not user or not user.is_authenticated:
        return False
    
    if user.is_superuser:
        return True
    
    user_role = get_user_role(user)
    return user_role in roles


def can_manage_department(user, department):
    """
    Check if user can manage a specific department.
    SUPER_ADMIN can manage any department.
    DEPT_HEAD can only manage their own department.
    """
    if not user or not user.is_authenticated:
        return False
    
    if user.is_superuser or has_role(user, 'SUPER_ADMIN'):
        return True
    
    profile = get_user_profile(user)
    if profile and has_role(user, 'DEPT_HEAD'):
        return profile.department == department
    
    return False


def can_update_grievance(user, grievance):
    """
    Check if user can update a grievance.
    SUPER_ADMIN: can update any grievance
    DEPT_HEAD: can update grievances in their department
    OFFICER: can only update grievances assigned to them
    """
    if not user or not user.is_authenticated:
        return False
    
    if user.is_superuser or has_role(user, 'SUPER_ADMIN'):
        return True
    
    profile = get_user_profile(user)
    if not profile:
        return False
    
    if has_role(user, 'DEPT_HEAD'):
        return grievance.department == profile.department
    
    if has_role(user, 'OFFICER'):
        return grievance.assigned_to == user
    
    return False


def can_view_grievance(user, grievance):
    """
    Check if user can view a grievance.
    SUPER_ADMIN: can view any grievance
    DEPT_HEAD: can view grievances in their department
    OFFICER: can view assigned grievances
    VIEWER: cannot view any grievance
    """
    if not user or not user.is_authenticated:
        return False
    
    if user.is_superuser or has_role(user, 'SUPER_ADMIN'):
        return True
    
    profile = get_user_profile(user)
    if not profile:
        return False
    
    if has_role(user, 'DEPT_HEAD'):
        return grievance.department == profile.department
    
    if has_role(user, 'OFFICER'):
        return grievance.assigned_to == user
    
    return False


# ========== DECORATORS ==========

def role_required(*roles):
    """
    Decorator to require specific roles for a view function.
    
    Usage:
        @role_required('SUPER_ADMIN', 'DEPT_HEAD')
        def my_view(request):
            ...
    """
    def decorator(view_func):
        @wraps(view_func)
        def wrapper(request, *args, **kwargs):
            if not has_role(request.user, *roles):
                raise PermissionDenied("You do not have permission to access this resource.")
            return view_func(request, *args, **kwargs)
        return wrapper
    return decorator


def permission_required(permission):
    """
    Decorator to require a specific permission for a view function.
    
    Usage:
        @permission_required('view_all_grievances')
        def my_view(request):
            ...
    """
    def decorator(view_func):
        @wraps(view_func)
        def wrapper(request, *args, **kwargs):
            if not has_permission(request.user, permission):
                raise PermissionDenied("You do not have permission to access this resource.")
            return view_func(request, *args, **kwargs)
        return wrapper
    return decorator


def active_user_required(view_func):
    """
    Decorator to require user to have an active profile.
    """
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        profile = get_user_profile(request.user)
        if not profile or not profile.is_active:
            raise PermissionDenied("Your user profile is not active.")
        return view_func(request, *args, **kwargs)
    return wrapper
