import csv
from django.http import HttpResponse
from django.contrib.auth.decorators import user_passes_test
from .models import Grievance, UserProfile

# Security helper
def is_superadmin(user):
    return user.is_authenticated and hasattr(user, 'userprofile') and user.userprofile.role == 'SUPER_ADMIN'

@user_passes_test(lambda u: u.is_staff)
def download_grievances_report(request):
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="grievance_report_2026.csv"'
    writer = csv.writer(response)
    
    writer.writerow(['Complaint ID', 'Subject', 'Department', 'Status', 'Submitted At', 'Citizen Name'])
    
    # Optimized fetch
    grievances = Grievance.objects.all().select_related('department')
    for g in grievances:
        writer.writerow([
            g.complaint_id,
            g.subject,
            g.department.name if g.department else 'N/A',
            g.status,
            g.submitted_at.strftime('%Y-%m-%d %H:%M'),
            g.citizen_name
        ])
    return response

@user_passes_test(is_superadmin) # Strictly for Super Admins
def export_users_csv(request):
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="users_report.csv"'
    writer = csv.writer(response)
    
    writer.writerow(['Username', 'Email', 'Role', 'Department', 'Date Joined'])

    users = UserProfile.objects.select_related('user', 'department').all()
    for profile in users:
        writer.writerow([
            profile.user.username,
            profile.user.email,
            profile.role,
            profile.department.name if profile.department else 'N/A',
            profile.user.date_joined.strftime('%Y-%m-%d') # Format date to string
        ])
    return response