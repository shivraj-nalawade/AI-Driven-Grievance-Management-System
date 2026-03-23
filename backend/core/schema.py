# backend/core/schema.py
import graphene
from .queries import Query
from .mutations import Mutation as GrievanceMutation
from .jwt_auth import AuthMutation


class Mutation(GrievanceMutation, AuthMutation, graphene.ObjectType):
    pass


schema = graphene.Schema(query=Query, mutation=Mutation)
