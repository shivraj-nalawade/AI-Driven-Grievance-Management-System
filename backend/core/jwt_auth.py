# backend/core/jwt_auth.py
import graphene
import graphql_jwt
from graphene_django import DjangoObjectType
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login, logout
from graphql_jwt.shortcuts import get_token

class UserType(DjangoObjectType):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name')

# ========== JWT TOKEN AUTH (for mobile/API) ==========
class ObtainJSONWebToken(graphql_jwt.JSONWebTokenMutation):
    user = graphene.Field(UserType)

    @classmethod
    def resolve(cls, root, info, **kwargs):
        return cls(user=info.context.user)

# ========== SESSION AUTH (for web) ==========
class LoginUser(graphene.Mutation):
    """Session-based login for web interface"""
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
    """Session-based logout for web interface"""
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

# ========== HYBRID AUTH (returns both token + session) ==========
class LoginWithToken(graphene.Mutation):
    """Returns JWT token AND creates session (best of both)"""
    token = graphene.String()
    user = graphene.Field(UserType)
    success = graphene.Boolean()
    message = graphene.String()

    class Arguments:
        username = graphene.String(required=True)
        password = graphene.String(required=True)

    def mutate(self, info, username, password):
        user = authenticate(username=username, password=password)
        
        if user is not None:
            # 1. Create session (for web)
            login(info.context, user)
            # 2. Generate JWT token (for mobile/API)
            token = get_token(user)
            
            return LoginWithToken(
                token=token,
                user=user,
                success=True,
                message="Login successful with token"
            )
        else:
            return LoginWithToken(
                token=None,
                user=None,
                success=False,
                message="Invalid credentials"
            )

class AuthMutation(graphene.ObjectType):
    # JWT Token Authentication (for mobile/API clients)
    token_auth = ObtainJSONWebToken.Field()
    verify_token = graphql_jwt.Verify.Field()
    refresh_token = graphql_jwt.Refresh.Field()
    revoke_token = graphql_jwt.Revoke.Field()
    
    # Session Authentication (for web browsers)
    login_user = LoginUser.Field()
    logout_user = LogoutUser.Field()
    
    # Hybrid Authentication (both token + session)
    login_with_token = LoginWithToken.Field()