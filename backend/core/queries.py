import graphene
from graphene_django.filter import DjangoFilterConnectionField
from .types import (
    GrievanceType, DepartmentType, CategoryType, 
    UserType, GrievancePage, GrievanceFilterInput, 
    PaginationInput, GrievancePaginatedResponse, PageInfo
)
from .models import Grievance, Department, Category, UserProfile
from django.contrib.auth.models import User
from django.db.models import Q
from .utils import (
    filter_and_paginate_grievances,
    get_dept_head_grievances,
    get_officer_grievances,
    get_pending_grievances,
    get_overdue_grievances,
    get_unassigned_grievances,
    get_high_rated_grievances
)


class Query(graphene.ObjectType):
    # ============= PUBLIC QUERIES =============
    
    track_grievance = graphene.Field(
        GrievanceType,
        complaint_id=graphene.String(required=True),
        mobile=graphene.String(required=True)
    )
    
    # Department queries for homepage
    active_departments = graphene.List(DepartmentType)
    department_detail = graphene.Field(
        DepartmentType,
        slug=graphene.String(),
        id=graphene.ID()
    )
    
    # ============= AUTHENTICATED QUERIES - BASIC =============
    
    my_grievances = graphene.Field(
        GrievancePage,
        status=graphene.String(),
        category=graphene.ID(),
        page=graphene.Int(default_value=1)
    )
    
    grievance_detail = graphene.Field(
        GrievanceType,
        id=graphene.ID(required=True)
    )
    
    # ============= AUTHENTICATED QUERIES - ADVANCED FILTERING =============
    
    # Advanced filtering with comprehensive options
    filtered_grievances = graphene.Field(
        GrievancePaginatedResponse,
        filters=GrievanceFilterInput(),
        pagination=PaginationInput(default_value={'page': 1, 'per_page': 20}),
        description="Advanced grievance search with comprehensive filtering options"
    )
    
    # Role-specific grievance queries
    department_grievances = graphene.Field(
        GrievancePaginatedResponse,
        department_id=graphene.ID(required=True),
        status=graphene.String(),
        page=graphene.Int(default_value=1),
        per_page=graphene.Int(default_value=20),
        description="Get all grievances in a specific department (dept head only)"
    )
    
    officer_grievances = graphene.Field(
        GrievancePaginatedResponse,
        officer_id=graphene.ID(required=True),
        status=graphene.String(),
        page=graphene.Int(default_value=1),
        per_page=graphene.Int(default_value=20),
        description="Get all grievances assigned to a specific officer"
    )
    
    # Special purpose queries
    pending_grievances = graphene.Field(
        GrievancePaginatedResponse,
        page=graphene.Int(default_value=1),
        per_page=graphene.Int(default_value=20),
        description="Get all pending grievances (SUBMITTED, UNDER_REVIEW, IN_PROGRESS)"
    )
    
    overdue_grievances = graphene.Field(
        GrievancePaginatedResponse,
        page=graphene.Int(default_value=1),
        per_page=graphene.Int(default_value=20),
        description="Get all overdue grievances (deadline passed, still pending)"
    )
    
    unassigned_grievances = graphene.Field(
        GrievancePaginatedResponse,
        page=graphene.Int(default_value=1),
        per_page=graphene.Int(default_value=20),
        description="Get all unassigned grievances"
    )
    
    high_rated_grievances = graphene.Field(
        GrievancePaginatedResponse,
        min_rating=graphene.Int(default_value=4),
        page=graphene.Int(default_value=1),
        per_page=graphene.Int(default_value=20),
        description="Get grievances with high citizen ratings"
    )
    
    # ============= REFERENCE QUERIES =============
    
    departments = graphene.List(DepartmentType)
    categories = graphene.List(CategoryType)
    users = graphene.List(UserType, department=graphene.ID())
    
    # ============= RESOLVERS =============
    
    def resolve_track_grievance(self, info, complaint_id, mobile):
        """Public query: Track complaint with ID + mobile"""
        try:
            return Grievance.objects.get(
                complaint_id=complaint_id,
                citizen_mobile=mobile
            )
        except Grievance.DoesNotExist:
            return None
    
    def resolve_active_departments(self, info):
        """Get all active departments for homepage (public)"""
        return Department.objects.filter(is_active=True).order_by('display_order', 'name')
    
    def resolve_department_detail(self, info, slug=None, id=None):
        """Get department by slug or ID (public)"""
        if slug:
            return Department.objects.filter(slug=slug, is_active=True).first()
        elif id:
            return Department.objects.filter(id=id, is_active=True).first()
        return None
    
    def resolve_my_grievances(self, info, status=None, category=None, page=1):
        """Get grievances assigned to logged-in officer (backward compatible)"""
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
    
    def resolve_filtered_grievances(self, info, filters=None, pagination=None):
        """Advanced filtering with comprehensive options"""
        user = info.context.user
        if not user.is_authenticated:
            return None
        
        # Start with base queryset
        queryset = Grievance.objects.all()
        
        # Parse pagination
        page = 1
        per_page = 20
        if pagination:
            page = pagination.get('page', 1)
            per_page = pagination.get('per_page', 20)
        
        # Parse filters
        if filters:
            statuses = filters.get('statuses', []) or []
            category_ids = filters.get('category_ids', []) or []
            department_ids = filters.get('department_ids', []) or []
            assigned_to_id = filters.get('assigned_to_id')
            search = filters.get('search')
            citizen_name = filters.get('citizen_name')
            citizen_mobile = filters.get('citizen_mobile')
            submitted_from = filters.get('submitted_from')
            submitted_to = filters.get('submitted_to')
            resolved_from = filters.get('resolved_from')
            resolved_to = filters.get('resolved_to')
            min_rating = filters.get('min_rating')
            include_overdue = filters.get('include_overdue', False)
            is_unassigned = filters.get('is_unassigned', False)
            sort_by = filters.get('sort_by', '-submitted_at')
            
            result = filter_and_paginate_grievances(
                queryset,
                page=page,
                per_page=per_page,
                status=statuses if statuses else None,
                category_ids=category_ids if category_ids else None,
                department_ids=department_ids if department_ids else None,
                assigned_to_id=assigned_to_id,
                search_query=search,
                date_from=submitted_from,
                date_to=submitted_to,
                include_overdue=include_overdue,
                include_unassigned=is_unassigned,
                min_rating=min_rating,
                sort_by=sort_by
            )
        else:
            # No filters, just paginate
            from .utils import paginate_queryset
            result = paginate_queryset(queryset, page, per_page)
        
        return GrievancePaginatedResponse(
            results=result.results,
            total_count=result.total_count,
            page=result.page,
            per_page=result.per_page,
            total_pages=result.total_pages,
            has_next=result.has_next,
            has_previous=result.has_previous
        )
    
    def resolve_department_grievances(self, info, department_id, status=None, page=1, per_page=20):
        """Get all grievances in a specific department (dept head only)"""
        user = info.context.user
        if not user.is_authenticated:
            return None
        
        try:
            profile = UserProfile.objects.get(user=user)
            # Only DEPT_HEAD and SUPER_ADMIN can access
            if profile.role not in ['DEPT_HEAD', 'SUPER_ADMIN']:
                return None
            
            # DEPT_HEAD can only access their own department
            if profile.role == 'DEPT_HEAD' and str(profile.department.id) != str(department_id):
                return None
        except UserProfile.DoesNotExist:
            return None
        
        queryset = Grievance.objects.filter(department_id=department_id)
        
        statuses = [status] if status else None
        result = filter_and_paginate_grievances(
            queryset,
            page=page,
            per_page=per_page,
            status=statuses
        )
        
        return GrievancePaginatedResponse(
            results=result.results,
            total_count=result.total_count,
            page=result.page,
            per_page=result.per_page,
            total_pages=result.total_pages,
            has_next=result.has_next,
            has_previous=result.has_previous
        )
    
    def resolve_officer_grievances(self, info, officer_id, status=None, page=1, per_page=20):
        """Get all grievances assigned to a specific officer"""
        user = info.context.user
        if not user.is_authenticated:
            return None
        
        queryset = Grievance.objects.filter(assigned_to_id=officer_id)
        
        statuses = [status] if status else None
        result = filter_and_paginate_grievances(
            queryset,
            page=page,
            per_page=per_page,
            status=statuses
        )
        
        return GrievancePaginatedResponse(
            results=result.results,
            total_count=result.total_count,
            page=result.page,
            per_page=result.per_page,
            total_pages=result.total_pages,
            has_next=result.has_next,
            has_previous=result.has_previous
        )
    
    def resolve_pending_grievances(self, info, page=1, per_page=20):
        """Get all pending grievances"""
        user = info.context.user
        if not user.is_authenticated:
            return None
        
        result = get_pending_grievances(Grievance.objects.all(), page, per_page)
        
        return GrievancePaginatedResponse(
            results=result.results,
            total_count=result.total_count,
            page=result.page,
            per_page=result.per_page,
            total_pages=result.total_pages,
            has_next=result.has_next,
            has_previous=result.has_previous
        )
    
    def resolve_overdue_grievances(self, info, page=1, per_page=20):
        """Get all overdue grievances"""
        user = info.context.user
        if not user.is_authenticated:
            return None
        
        result = get_overdue_grievances(Grievance.objects.all(), page, per_page)
        
        return GrievancePaginatedResponse(
            results=result.results,
            total_count=result.total_count,
            page=result.page,
            per_page=result.per_page,
            total_pages=result.total_pages,
            has_next=result.has_next,
            has_previous=result.has_previous
        )
    
    def resolve_unassigned_grievances(self, info, page=1, per_page=20):
        """Get all unassigned grievances"""
        user = info.context.user
        if not user.is_authenticated:
            return None
        
        result = get_unassigned_grievances(Grievance.objects.all(), page, per_page)
        
        return GrievancePaginatedResponse(
            results=result.results,
            total_count=result.total_count,
            page=result.page,
            per_page=result.per_page,
            total_pages=result.total_pages,
            has_next=result.has_next,
            has_previous=result.has_previous
        )
    
    def resolve_high_rated_grievances(self, info, min_rating=4, page=1, per_page=20):
        """Get grievances with high citizen ratings"""
        user = info.context.user
        if not user.is_authenticated:
            return None
        
        result = get_high_rated_grievances(Grievance.objects.all(), min_rating, page, per_page)
        
        return GrievancePaginatedResponse(
            results=result.results,
            total_count=result.total_count,
            page=result.page,
            per_page=result.per_page,
            total_pages=result.total_pages,
            has_next=result.has_next,
            has_previous=result.has_previous
        )
    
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