# backend/core/schema.py
import graphene
from .queries import Query
from .mutations import Mutation, AddSimpleDepartmentMutation
from .jwt_auth import AuthMutation

# Combine all mutations
class Mutation(Mutation, AuthMutation, graphene.ObjectType):
    pass

schema = graphene.Schema(query=Query, mutation=Mutation)
add_simple_department = AddSimpleDepartmentMutation.Field()