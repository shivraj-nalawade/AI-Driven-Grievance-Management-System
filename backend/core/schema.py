# backend/core/schema.py
import graphene
from .queries import Query
from .mutations import Mutation
from .auth import AuthMutation  # Changed from jwt_auth to auth

# Combine all mutations
class Mutation(Mutation, AuthMutation, graphene.ObjectType):
    pass

schema = graphene.Schema(query=Query, mutation=Mutation)