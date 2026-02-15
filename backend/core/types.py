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


# ------------------ PAGINATION OBJECT ------------------

class GrievancePage(graphene.ObjectType):
    results = graphene.List(GrievanceType)
    total_count = graphene.Int()
    page = graphene.Int()
    total_pages = graphene.Int()
