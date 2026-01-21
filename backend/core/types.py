# backend/core/types.py
import graphene
from graphene_django import DjangoObjectType
from .models import (
    Department, Category, Grievance, 
    GrievanceAttachment, StatusHistory, UserProfile
)
from django.contrib.auth.models import User
from django.utils import timezone

# User Type
class UserType(DjangoObjectType):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name')
        interfaces = (graphene.relay.Node,)

# Department Type
class DepartmentType(DjangoObjectType):
    class Meta:
        model = Department
        fields = '__all__'
        interfaces = (graphene.relay.Node,)

# Category Type
class CategoryType(DjangoObjectType):
    class Meta:
        model = Category
        fields = '__all__'
        interfaces = (graphene.relay.Node,)

# Attachment Type
class AttachmentType(DjangoObjectType):
    class Meta:
        model = GrievanceAttachment
        fields = '__all__'
        interfaces = (graphene.relay.Node,)

# Status History Type
class StatusHistoryType(DjangoObjectType):
    class Meta:
        model = StatusHistory
        fields = '__all__'
        interfaces = (graphene.relay.Node,)

# Grievance Type (Main)
class GrievanceType(DjangoObjectType):
    days_remaining = graphene.Int()
    
    class Meta:
        model = Grievance
        fields = '__all__'
        interfaces = (graphene.relay.Node,)
    
    def resolve_days_remaining(self, info):
        if self.deadline:
            remaining = (self.deadline - timezone.now()).days
            return max(0, remaining)
        return None

# Input Types for Mutations
class GrievanceInput(graphene.InputObjectType):
    citizen_name = graphene.String(required=True)
    citizen_mobile = graphene.String(required=True)
    citizen_email = graphene.String()
    subject = graphene.String(required=True)
    description = graphene.String(required=True)
    category_id = graphene.ID(required=True)

# For Pagination
class GrievancePage(graphene.ObjectType):
    results = graphene.List(GrievanceType)
    total_count = graphene.Int()
    page = graphene.Int()
    total_pages = graphene.Int()