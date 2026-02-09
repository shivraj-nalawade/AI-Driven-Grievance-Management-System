import graphene
from graphene_django.filter import DjangoFilterConnectionField
from .types import (
    GrievanceType, DepartmentType, CategoryType, 
    UserType, GrievancePage
)
from .models import Grievance, Department, Category, UserProfile
from django.contrib.auth.models import User
from django.db.models import Q

class Query(graphene.ObjectType):
    # Public Queries
    track_grievance = graphene.Field(
        GrievanceType,
        complaint_id=graphene.String(required=True),
        mobile=graphene.String(required=True)
    )
    
    # NEW: Department queries for homepage
    active_departments = graphene.List(DepartmentType)
    department_detail = graphene.Field(
        DepartmentType,
        slug=graphene.String(),
        id=graphene.ID()
    )
    
    # Authenticated Queries
    my_grievances = graphene.Field(
        GrievancePage,
        status=graphene.String(),
        category=graphene.ID(),
        page=graphene.Int()  # ✅ Just graphene.Int()
    )
    
    grievance_detail = graphene.Field(
        GrievanceType,
        id=graphene.ID(required=True)
    )
    
    departments = graphene.List(DepartmentType)
    categories = graphene.List(CategoryType)
    users = graphene.List(UserType, department=graphene.ID())
    
    def resolve_track_grievance(self, info, complaint_id, mobile):
        """Public query: Track complaint with ID + mobile"""
        try:
            return Grievance.objects.get(
                complaint_id=complaint_id,
                citizen_mobile=mobile
            )
        except Grievance.DoesNotExist:
            return None
    
    # NEW: Resolver for active departments
    def resolve_active_departments(self, info):
        """Get all active departments for homepage (public)"""
        return Department.objects.filter(is_active=True).order_by('display_order', 'name')
    
    # NEW: Resolver for department detail
    def resolve_department_detail(self, info, slug=None, id=None):
        """Get department by slug or ID (public)"""
        if slug:
            return Department.objects.filter(slug=slug, is_active=True).first()
        elif id:
            return Department.objects.filter(id=id, is_active=True).first()
        return None
    
    def resolve_my_grievances(self, info, status=None, category=None, page=1):
        """Get grievances assigned to logged-in officer"""
        user = info.context.user
        if not user.is_authenticated:
            return None
        
        # Get user's profile to check department
        try:
            profile = UserProfile.objects.get(user=user)
            if profile.role == 'OFFICER':
                queryset = Grievance.objects.filter(assigned_to=user)
            elif profile.role == 'DEPT_HEAD':
                # Department head sees all grievances in their department
                queryset = Grievance.objects.filter(department=profile.department)
            else:
                queryset = Grievance.objects.none()
        except UserProfile.DoesNotExist:
            queryset = Grievance.objects.none()
        
        # Apply filters
        if status:
            queryset = queryset.filter(status=status)
        if category:
            queryset = queryset.filter(category_id=category)
        
        # Pagination
        per_page = 20
        total_count = queryset.count()
        total_pages = (total_count + per_page - 1) // per_page
        offset = (page - 1) * per_page
        
        return GrievancePage(
            results=queryset[offset:offset+per_page],
            total_count=total_count,
            page=page,
            total_pages=total_pages
        )
    
    def resolve_grievance_detail(self, info, id):
        """Get single grievance by ID (authenticated only)"""
        user = info.context.user
        if not user.is_authenticated:
            return None
        try:
            return Grievance.objects.get(id=id)
        except Grievance.DoesNotExist:
            return None
    
    def resolve_departments(self, info):
        return Department.objects.filter(is_active=True)
    
    def resolve_categories(self, info):
        return Category.objects.filter(is_active=True)
    
    def resolve_users(self, info, department=None):
        """Get users filtered by department (for admin assignment)"""
        if not info.context.user.is_authenticated:
            return []
        
        profiles = UserProfile.objects.filter(is_active=True)
        if department:
            profiles = profiles.filter(department_id=department)
        
        return [profile.user for profile in profiles]