import django_filters
from .models import Grievance

class GrievanceFilter(django_filters.FilterSet):
    # Search by title (partial) or ticket ID (exact)
    search = django_filters.CharFilter(field_name='title', lookup_expr='icontains')
    ticket = django_filters.CharFilter(field_name='ticket_id', lookup_expr='iexact')

    class Meta:
        model = Grievance
        fields = {
            'status': ['exact'],
            'priority': ['exact'],
            'department': ['exact'],
            'category': ['exact'],
        }