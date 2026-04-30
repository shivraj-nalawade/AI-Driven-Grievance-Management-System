import graphene
from graphene_django import DjangoObjectType
from .models import (
    Department, Category, Grievance, 
    GrievanceAttachment, StatusHistory, UserProfile
)
from django.contrib.auth.models import User
from django.utils import timezone


# ------------------ USER ------------------

# ------------------ USER ------------------

class UserType(DjangoObjectType):
    # ✅ 1. Add these explicit fields to support your React query
    role = graphene.String()
    department = graphene.Field(lambda: DepartmentType) # Use lambda to avoid circular import issues
    date_joined = graphene.DateTime()

    class Meta:
        model = User
        # ✅ 2. Keep the standard fields you already had
        fields = ("id", "username", "email", "is_staff", "is_active", "date_joined")

    # ✅ 3. Resolver for role: Fetches from the linked UserProfile
    def resolve_role(self, info):
        try:
            return self.userprofile.role
        except Exception:
            return "CITIZEN" # Fallback if no profile exists

    # ✅ 4. Resolver for department: Fetches from the linked UserProfile
    def resolve_department(self, info):
        try:
            return self.userprofile.department
        except Exception:
            return None

    # ✅ 5. Handle the createdAt vs date_joined naming
    def resolve_created_at(self, info):
        return self.date_joined

# ------------------ DEPARTMENT ------------------

# ------------------ DEPARTMENT ------------------

class DepartmentType(DjangoObjectType):
    # ✅ 1. Add an explicit field for the head's name
    head = graphene.String()

    class Meta:
        model = Department
        fields = '__all__'

    # ✅ 2. Resolver to find the User associated as DEPT_HEAD for this department
    def resolve_head(self, info):
        try:
            # We look for a UserProfile that matches this department and has the correct role
            head_profile = UserProfile.objects.filter(
                department=self, 
                role='DEPT_HEAD'
            ).select_related('user').first()
            
            if head_profile:
                # Return the username or full name of the user
                return head_profile.user.username
            return "N/A"
        except Exception:
            return "N/A"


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



# ------------------ ANALYTICS & STATS ------------------

class DepartmentStatType(graphene.ObjectType):
    """Breakdown of grievances per department"""
    name = graphene.String()
    total_count = graphene.Int()
    resolved_count = graphene.Int()
    pending_count = graphene.Int()
    resolution_rate = graphene.Float()

class AdminDashboardStatsType(graphene.ObjectType):
    """Main stats object for the Admin Dashboard"""
    total_grievances = graphene.Int()
    pending_grievances = graphene.Int()
    in_progress_grievances = graphene.Int()
    resolved_grievances = graphene.Int()
    
    # Advanced Aggregations
    avg_resolution_days = graphene.Float()
    department_breakdown = graphene.List(DepartmentStatType)
    
    # Weekly Trend Data (for charts)
    weekly_trend = graphene.List(graphene.Int)