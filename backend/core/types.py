import graphene
from graphene_django import DjangoObjectType
from .models import (
    Department, Category, Grievance, 
    GrievanceAttachment, StatusHistory, UserProfile
)
from django.contrib.auth.models import User
from django.utils import timezone


# ------------------ USER ------------------

class UserType(DjangoObjectType):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name')


# ------------------ DEPARTMENT ------------------

class DepartmentType(DjangoObjectType):
    class Meta:
        model = Department
        fields = '__all__'


# ------------------ CATEGORY ------------------

class CategoryType(DjangoObjectType):
    class Meta:
        model = Category
        fields = '__all__'


# ------------------ ATTACHMENT ------------------

class AttachmentType(DjangoObjectType):
    class Meta:
        model = GrievanceAttachment
        fields = '__all__'

    # Add a custom field to ensure we get a full URL
    url = graphene.String()

    def resolve_url(self, info):
        if self.file:
            # info.context is the HttpRequest object
            # build_absolute_uri() turns '/media/photo.jpg' into 'http://127.0.0.1:8000/media/photo.jpg'
            return info.context.build_absolute_uri(self.file.url)
        return None


# ------------------ STATUS HISTORY ------------------

class StatusHistoryType(DjangoObjectType):
    class Meta:
        model = StatusHistory
        fields = '__all__'


# ------------------ GRIEVANCE ------------------

class GrievanceType(DjangoObjectType):
    days_remaining = graphene.Int()
    
    class Meta:
        model = Grievance
        fields = '__all__'
    
    def resolve_days_remaining(self, info):
        if self.deadline:
            remaining = (self.deadline - timezone.now()).days
            return max(0, remaining)
        return None


# ------------------ INPUT TYPES ------------------

class GrievanceInput(graphene.InputObjectType):
    citizen_name = graphene.String(required=True)
    citizen_mobile = graphene.String(required=True)
    citizen_email = graphene.String()
    subject = graphene.String(required=True)
    description = graphene.String(required=True)
    category_id = graphene.ID(required=True)

class GrievancePage(graphene.ObjectType):
    results = graphene.List(GrievanceType)
    total_count = graphene.Int()
    page = graphene.Int()
    total_pages = graphene.Int()

class GrievanceFilterInput(graphene.InputObjectType):
    """
    Comprehensive filter input for grievance queries.
    All fields are optional and combine with AND logic.
    """
    statuses = graphene.List(graphene.String, description="Filter by multiple statuses")
    
    category_ids = graphene.List(graphene.ID, description="Filter by category IDs")
    department_ids = graphene.List(graphene.ID, description="Filter by department IDs")
    
    assigned_to_id = graphene.ID(description="Filter by assigned officer ID")
    is_unassigned = graphene.Boolean(description="If true, only show unassigned grievances")
    
    search = graphene.String(description="Search across complaint_id, citizen_name, subject, description")
    
    citizen_name = graphene.String(description="Filter by citizen name (partial match)")
    citizen_mobile = graphene.String(description="Filter by exact citizen mobile number")
    
    submitted_from = graphene.DateTime(description="Grievances submitted after this date")
    submitted_to = graphene.DateTime(description="Grievances submitted before this date")
    
    resolved_from = graphene.DateTime(description="Grievances resolved after this date")
    resolved_to = graphene.DateTime(description="Grievances resolved before this date")
    
    min_rating = graphene.Int(description="Minimum citizen rating (1-5)")
    
    include_overdue = graphene.Boolean(description="Only include overdue grievances")
    
    sort_by = graphene.String(
        description="Sort field: -submitted_at (default), submitted_at, -resolved_at, deadline, -citizen_rating"
    )


class PaginationInput(graphene.InputObjectType):
    """Pagination parameters"""
    page = graphene.Int(default_value=1, description="Page number (1-indexed)")
    per_page = graphene.Int(default_value=20, description="Items per page (max 100)")

class GrievancePaginatedResponse(graphene.ObjectType):
    """Enhanced paginated response with additional metadata"""
    results = graphene.List(GrievanceType, description="List of grievances")
    total_count = graphene.Int(description="Total number of matching grievances")
    page = graphene.Int(description="Current page number")
    per_page = graphene.Int(description="Items per page")
    total_pages = graphene.Int(description="Total number of pages")
    has_next = graphene.Boolean(description="Whether there is a next page")
    has_previous = graphene.Boolean(description="Whether there is a previous page")


class PageInfo(graphene.ObjectType):
    """Standard pagination info object"""
    current_page = graphene.Int()
    total_pages = graphene.Int()
    total_items = graphene.Int()
    items_per_page = graphene.Int()
    has_next = graphene.Boolean()
    has_previous = graphene.Boolean()
