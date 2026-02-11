import django_filters
from .models import Grievance, Department, Category
from django.db.models import Q
from datetime import timedelta
from django.utils import timezone


class GrievanceFilter(django_filters.FilterSet):
    """
    Comprehensive filter for Grievance model using django-filter.
    Supports multiple filter types for flexible querying.
    """
    
    # Text search - across complaint_id, citizen_name, subject, description
    search = django_filters.CharFilter(
        method='filter_search',
        label='Search'
    )
    
    # Complaint ID - exact or partial match
    complaint_id = django_filters.CharFilter(
        field_name='complaint_id',
        lookup_expr='icontains',
        label='Complaint ID'
    )
    
    # Citizen info filters
    citizen_name = django_filters.CharFilter(
        field_name='citizen_name',
        lookup_expr='icontains',
        label='Citizen Name'
    )
    
    citizen_mobile = django_filters.CharFilter(
        field_name='citizen_mobile',
        lookup_expr='iexact',
        label='Citizen Mobile'
    )
    
    # Status filter
    status = django_filters.MultipleChoiceFilter(
        field_name='status',
        choices=Grievance.STATUS_CHOICES,
        label='Status'
    )
    
    # Department filter
    department = django_filters.ModelChoiceFilter(
        field_name='department',
        queryset=Department.objects.filter(is_active=True),
        label='Department'
    )
    
    # Category filter
    category = django_filters.ModelChoiceFilter(
        field_name='category',
        queryset=Category.objects.filter(is_active=True),
        label='Category'
    )
    
    # Assignment filter
    assigned_to = django_filters.CharFilter(
        field_name='assigned_to__username',
        lookup_expr='iexact',
        label='Assigned Officer'
    )
    
    # Date range filters
    submitted_from = django_filters.DateTimeFilter(
        field_name='submitted_at',
        lookup_expr='gte',
        label='Submitted From'
    )
    
    submitted_to = django_filters.DateTimeFilter(
        field_name='submitted_at',
        lookup_expr='lte',
        label='Submitted To'
    )
    
    resolved_from = django_filters.DateTimeFilter(
        field_name='resolved_at',
        lookup_expr='gte',
        label='Resolved From'
    )
    
    resolved_to = django_filters.DateTimeFilter(
        field_name='resolved_at',
        lookup_expr='lte',
        label='Resolved To'
    )
    
    # Rating filter
    rating_min = django_filters.NumberFilter(
        field_name='citizen_rating',
        lookup_expr='gte',
        label='Minimum Rating'
    )
    
    rating_max = django_filters.NumberFilter(
        field_name='citizen_rating',
        lookup_expr='lte',
        label='Maximum Rating'
    )
    
    # Special filters
    is_overdue = django_filters.BooleanFilter(
        method='filter_overdue',
        label='Overdue Only'
    )
    
    is_unassigned = django_filters.BooleanFilter(
        method='filter_unassigned',
        label='Unassigned Only'
    )
    
    # Ordering
    ordering = django_filters.OrderingFilter(
        fields=(
            ('-submitted_at', 'Newest First'),
            ('submitted_at', 'Oldest First'),
            ('-resolved_at', 'Recently Resolved'),
            ('deadline', 'Deadline Soon'),
            ('-citizen_rating', 'Highest Rated'),
        ),
        label='Sort By'
    )

    class Meta:
        model = Grievance
        fields = [
            'status', 'department', 'category', 
            'assigned_to', 'complaint_id', 'citizen_name', 
            'citizen_mobile', 'is_overdue', 'is_unassigned'
        ]
    
    def filter_search(self, queryset, name, value):
        """
        Custom search filter across multiple fields.
        Searches complaint_id, citizen_name, subject, and description.
        """
        if not value:
            return queryset
        
        return queryset.filter(
            Q(complaint_id__icontains=value) |
            Q(citizen_name__icontains=value) |
            Q(subject__icontains=value) |
            Q(description__icontains=value)
        )
    
    def filter_overdue(self, queryset, name, value):
        """Filter for overdue grievances (deadline passed and still pending)"""
        if not value:
            return queryset
        
        now = timezone.now()
        return queryset.filter(
            deadline__lt=now,
            status__in=['SUBMITTED', 'UNDER_REVIEW', 'IN_PROGRESS']
        )
    
    def filter_unassigned(self, queryset, name, value):
        """Filter for unassigned grievances"""
        if not value:
            return queryset
        
        return queryset.filter(assigned_to__isnull=True)