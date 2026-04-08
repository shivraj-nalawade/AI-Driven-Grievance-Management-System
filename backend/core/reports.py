import csv
from django.http import HttpResponse
from .models import Grievance

def export_grievances_csv(queryset):
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="grievances_report.csv"'

    writer = csv.writer(response)
    # Write Header Row
    writer.writerow([
        'Complaint ID', 'Subject', 'Department', 'Status', 
        'Citizen Name', 'Submitted At', 'Resolved At'
    ])

    # Write Data Rows
    for g in queryset:
        writer.writerow([
            g.complaint_id,
            g.subject,
            g.department.name if g.department else 'N/A',
            g.get_status_display(),
            g.citizen_name,
            g.submitted_at.strftime('%Y-%m-%d %H:%M'),
            g.resolved_at.strftime('%Y-%m-%d %H:%M') if g.resolved_at else 'Pending'
        ])

    return response