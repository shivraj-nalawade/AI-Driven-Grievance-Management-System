"""
Role-based permissions system for GrievanceFlow
Optimized for both Django Views and GraphQL Mutations/Queries.
"""

from functools import wraps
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
        'view_all_grievances', 'view_all_users', 'manage_all_departments',
        'manage_permissions', 'assign_grievances', 'update_any_grievance',
        'delete_grievance', 'view_reports', 'manage_categories',
    ],
    'DEPT_HEAD': [
        'view_department_grievances', 'view_department_users', 'manage_department',
        'assign_grievances', 'update_grievance', 'view_reports',
    ],
    'OFFICER': [
        'view_assigned_grievances', 'update_assigned_grievance', 'view_own_profile',
    ],
    'VIEWER': [
        'view_public_grievances',
    ],
}

# ========== HELPER FUNCTIONS ==========

def get_user_profile(user):
    try:
        return user.userprofile
    except (UserProfile.DoesNotExist, AttributeError):
        return None

# ADD THIS FUNCTION BELOW
def get_user_role(user):
    """Get the role of a user from their profile"""
    profile = get_user_profile(user)
    return profile.role if profile else None

def has_role(user, *roles):
    if not user or not user.is_authenticated:
        return False
    if user.is_superuser:
        return True
    profile = get_user_profile(user)
    return profile.role in roles if profile else False

# ========== GRAPHQL DECORATORS (Intern 2 Style) ==========
# Use these for schema.py mutations and queries

def login_required(func):
    @wraps(func)
    def wrapper(cls, root, info, **kwargs):
        if not info.context.user.is_authenticated:
            raise PermissionDenied("Authentication required")
        return func(cls, root, info, **kwargs)
    return wrapper

def officer_required(func):
    @wraps(func)
    @login_required
    def wrapper(cls, root, info, **kwargs):
        if not has_role(info.context.user, 'OFFICER', 'DEPT_HEAD', 'SUPER_ADMIN'):
            raise PermissionDenied("Officer access required")
        return func(cls, root, info, **kwargs)
    return wrapper

def department_head_required(func):
    @wraps(func)
    @login_required
    def wrapper(cls, root, info, **kwargs):
        if not has_role(info.context.user, 'DEPT_HEAD', 'SUPER_ADMIN'):
            raise PermissionDenied("Department head access required")
        return func(cls, root, info, **kwargs)
    return wrapper

def super_admin_required(func):
    @wraps(func)
    @login_required
    def wrapper(cls, root, info, **kwargs):
        if not has_role(info.context.user, 'SUPER_ADMIN'):
            raise PermissionDenied("Super admin access required")
        return func(cls, root, info, **kwargs)
    return wrapper

# ========== DJANGO VIEW DECORATORS (Your Style) ==========
# Use these for regular python views if needed

def role_required(*roles):
    def decorator(view_func):
        @wraps(view_func)
        def wrapper(request, *args, **kwargs):
            if not has_role(request.user, *roles):
                raise PermissionDenied("Access denied.")
            return view_func(request, *args, **kwargs)
        return wrapper
    return decorator


# ========== HELPER FUNCTIONS ==========

# ... (keep your existing get_user_profile, get_user_role, and has_role functions) ...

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