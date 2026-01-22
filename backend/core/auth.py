# backend/core/auth.py
import graphene
from graphene_django import DjangoObjectType
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User

class UserType(DjangoObjectType):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name')

class LoginUser(graphene.Mutation):
    """Mutation to login user (session-based)"""
    user = graphene.Field(UserType)
    success = graphene.Boolean()
    message = graphene.String()
    
    class Arguments:
        username = graphene.String(required=True)
        password = graphene.String(required=True)
    
    def mutate(self, info, username, password):
        user = authenticate(username=username, password=password)
        
        if user is not None:
            login(info.context, user)
            return LoginUser(
                user=user,
                success=True,
                message="Login successful"
            )
        else:
            return LoginUser(
                user=None,
                success=False,
                message="Invalid credentials"
            )

class LogoutUser(graphene.Mutation):
    """Mutation to logout user"""
    success = graphene.Boolean()
    message = graphene.String()
    
    def mutate(self, info):
        if info.context.user.is_authenticated:
            logout(info.context)
            return LogoutUser(
                success=True,
                message="Logout successful"
            )
        else:
            return LogoutUser(
                success=False,
                message="No user logged in"
            )

class AuthMutation(graphene.ObjectType):
    login_user = LoginUser.Field()
    logout_user = LogoutUser.Field()