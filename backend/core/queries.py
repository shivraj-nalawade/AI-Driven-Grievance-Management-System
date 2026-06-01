import graphene
from django.db.models import Count, Q, Avg, F
from graphene_django.filter import DjangoFilterConnectionField
from .types import (
    GrievanceType, DepartmentType, CategoryType, 
    UserType, GrievancePage, GrievanceFilterInput, 
    PaginationInput, GrievancePaginatedResponse, PageInfo,
    AdminDashboardStatsType, DepartmentStatType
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
    # ============= NEW: ANALYTICS QUERIES (Day 15-16) =============
    
    admin_dashboard_stats = graphene.Field(AdminDashboardStatsType)

    # ============= PUBLIC QUERIES =============
    
    grievance_by_complaint_id = graphene.Field(
        GrievanceType, 
        complaint_id=graphene.String(required=True)
    )

    track_grievance = graphene.Field(
        GrievanceType,
        complaint_id=graphene.String(required=True),
        mobile=graphene.String(required=True)
    )
    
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
    
    filtered_grievances = graphene.Field(
        GrievancePaginatedResponse,
        filters=GrievanceFilterInput(),
        pagination=PaginationInput(default_value={'page': 1, 'per_page': 20}),
    )
    
    department_grievances = graphene.Field(
        GrievancePaginatedResponse,
        department_id=graphene.ID(required=True),
        status=graphene.String(),
        page=graphene.Int(default_value=1),
        per_page=graphene.Int(default_value=20),
    )
    
    officer_grievances = graphene.Field(
        GrievancePaginatedResponse,
        officer_id=graphene.ID(required=True),
        status=graphene.String(),
        page=graphene.Int(default_value=1),
        per_page=graphene.Int(default_value=20),
    )
    
    pending_grievances = graphene.Field(
        GrievancePaginatedResponse,
        page=graphene.Int(default_value=1),
        per_page=graphene.Int(default_value=20),
    )
    
    overdue_grievances = graphene.Field(
        GrievancePaginatedResponse,
        page=graphene.Int(default_value=1),
        per_page=graphene.Int(default_value=20),
    )
    
    unassigned_grievances = graphene.Field(
        GrievancePaginatedResponse,
        page=graphene.Int(default_value=1),
        per_page=graphene.Int(default_value=20),
    )
    
    high_rated_grievances = graphene.Field(
        GrievancePaginatedResponse,
        min_rating=graphene.Int(default_value=4),
        page=graphene.Int(default_value=1),
        per_page=graphene.Int(default_value=20),
    )
    
    # ============= REFERENCE QUERIES =============
    
    departments = graphene.List(DepartmentType)
    categories = graphene.List(CategoryType)
    users = graphene.List(UserType, department=graphene.ID())
    
    # ============= RESOLVERS =============

    def resolve_admin_dashboard_stats(self, info):
        """
        Dashboard statistics with aggregations. Accessible by the public landing page.
        """
        user = info.context.user

        # 1. System-wide Aggregations (Safe to expose to the public landing page)
        base_stats = Grievance.objects.aggregate(
            total=Count('id'),
            pending=Count('id', filter=Q(status='SUBMITTED') | Q(status='IN_PROGRESS')), 
            progress=Count('id', filter=Q(status='IN_PROGRESS')),
            resolved=Count('id', filter=Q(status='RESOLVED'))
        )

        # 2. Performance Metric: Average Resolution Time
        avg_res = Grievance.objects.filter(status='RESOLVED').annotate(
            duration=F('resolved_at') - F('submitted_at')
        ).aggregate(Avg('duration'))
        
        avg_days = 0.0
        if avg_res['duration__avg']:
            avg_days = round(avg_res['duration__avg'].total_seconds() / 86400, 1)

        # 🔐 Restrict detailed department-by-department breakdowns to staff members only
        dept_list = []
        if user and user.is_authenticated and user.is_staff:
            # 🌟 FIXED: Changed status filters from 'OPEN' to match database choices ('SUBMITTED' & 'IN_PROGRESS')
            depts = Department.objects.filter(is_active=True).annotate(
                t_count=Count('grievance'),
                r_count=Count('grievance', filter=Q(grievance__status='RESOLVED')),
                p_count=Count('grievance', filter=Q(grievance__status='SUBMITTED') | Q(grievance__status='IN_PROGRESS'))
            )
            for d in depts:
                rate = (d.r_count / d.t_count * 100) if d.t_count > 0 else 0
                dept_list.append(DepartmentStatType(
                    name=d.name,
                    total_count=d.t_count,
                    resolved_count=d.r_count,
                    pending_count=d.p_count,
                    resolution_rate=round(rate, 1)
                ))

        return AdminDashboardStatsType(
            total_grievances=base_stats['total'],
            pending_grievances=base_stats['pending'],
            in_progress_grievances=base_stats['progress'],
            resolved_grievances=base_stats['resolved'],
            avg_resolution_days=avg_days,
            department_breakdown=dept_list
        )
    
    def resolve_grievance_by_complaint_id(self, info, complaint_id):
        try:
            return Grievance.objects.get(complaint_id=complaint_id)
        except Grievance.DoesNotExist:
            return None

    def resolve_track_grievance(self, info, complaint_id, mobile):
        try:
            return Grievance.objects.get(complaint_id=complaint_id, citizen_mobile=mobile)
        except Grievance.DoesNotExist:
            return None
    
    def resolve_active_departments(self, info):
        return Department.objects.filter(is_active=True).order_by('display_order', 'name')
    
    def resolve_department_detail(self, info, slug=None, id=None):
        if slug:
            return Department.objects.filter(slug=slug, is_active=True).first()
        elif id:
            return Department.objects.filter(id=id, is_active=True).first()
        return None
    
    def resolve_my_grievances(self, info, status=None, category=None, page=1):
        """Get grievances with Role-Based filtering (including Super Admin)"""
        user = info.context.user
        if not user.is_authenticated:
            return None
        
        try:
            profile = UserProfile.objects.get(user=user)
            
            # --- ROLE-BASED LOGIC ---
            if profile.role == 'SUPER_ADMIN':
                # Super Admin sees EVERYTHING
                queryset = Grievance.objects.all()
                
            elif profile.role == 'DEPT_HEAD':
                # Dept Head sees their entire department
                queryset = Grievance.objects.filter(department=profile.department)
                
            elif profile.role == 'OFFICER':
                # Officer only sees what is assigned to them
                queryset = Grievance.objects.filter(assigned_to=user)
            else:
                queryset = Grievance.objects.none()
                
        except UserProfile.DoesNotExist:
            queryset = Grievance.objects.none()
        
        # --- APPLY FILTERS ---
        if status and status.upper() != 'ALL':
            queryset = queryset.filter(status=status.upper())
            
        if category:
            queryset = queryset.filter(category_id=category)
        
        # --- PAGINATION (Exactly as before) ---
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
        # ... (keep the rest of the pagination code)
    
    def resolve_grievance_detail(self, info, id):
        if not info.context.user.is_authenticated:
            return None
        try:
            return Grievance.objects.get(id=id)
        except Grievance.DoesNotExist:
            return None
    
    def resolve_filtered_grievances(self, info, filters=None, pagination=None):
        if not info.context.user.is_authenticated:
            return None
        
        queryset = Grievance.objects.all()
        page = pagination.get('page', 1) if pagination else 1
        per_page = pagination.get('per_page', 20) if pagination else 20
        
        if filters:
            statuses = filters.get('statuses')
            # Handle 'All' logic in filters
            if statuses and 'ALL' in [s.upper() for s in statuses]:
                statuses = None

            result = filter_and_paginate_grievances(
                queryset,
                page=page,
                per_page=per_page,
                status=statuses,
                category_ids=filters.get('category_ids'),
                department_ids=filters.get('department_ids'),
                assigned_to_id=filters.get('assigned_to_id'),
                search_query=filters.get('search'),
                date_from=filters.get('submitted_from'),
                date_to=filters.get('submitted_to'),
                include_overdue=filters.get('include_overdue', False),
                include_unassigned=filters.get('is_unassigned', False),
                min_rating=filters.get('min_rating'),
                sort_by=filters.get('sort_by', '-submitted_at')
            )
        else:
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
    
    def resolve_officer_grievances(self, info, officer_id, status=None, page=1, per_page=20):
        if not info.context.user.is_authenticated:
            return None
        
        queryset = Grievance.objects.filter(assigned_to_id=officer_id)
        
        # FIXED: Ensure 'Resolved' is included when requested
        statuses = None
        if status and status.upper() != 'ALL':
            statuses = [status.upper()]
            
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

    # --- Keep remaining resolvers (pending, overdue, unassigned, etc.) exactly as they were ---
    def resolve_pending_grievances(self, info, page=1, per_page=20):
        if not info.context.user.is_authenticated: return None
        result = get_pending_grievances(Grievance.objects.all(), page, per_page)
        return GrievancePaginatedResponse(results=result.results, total_count=result.total_count, page=result.page, per_page=result.per_page, total_pages=result.total_pages, has_next=result.has_next, has_previous=result.has_previous)

    def resolve_departments(self, info):
        return Department.objects.filter(is_active=True)
    
    def resolve_categories(self, info):
        return Category.objects.filter(is_active=True)
    
    def resolve_users(self, info, department=None):
        if not info.context.user.is_authenticated: return []
        profiles = UserProfile.objects.filter(is_active=True)
        if department: profiles = profiles.filter(department_id=department)
        return [profile.user for profile in profiles]