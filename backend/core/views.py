import csv
from django.http import HttpResponse, HttpResponseForbidden
from django.contrib.auth import get_user_model
from .models import Grievance, UserProfile
from graphql_jwt.utils import jwt_decode

User = get_user_model()

def authenticate_via_token(request):
    """Extracts the JWT token from the URL and returns the User."""
    token = request.GET.get('token')
    if not token:
        return None
    try:
        payload = jwt_decode(token)
        username = payload.get('username')
        return User.objects.get(username=username)
    except Exception:
        return None

def download_grievances_report(request):
    user = authenticate_via_token(request)
    if not user or not user.is_staff:
        return HttpResponseForbidden("Access Denied.")

    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="grievance_report.csv"'
    writer = csv.writer(response)
    writer.writerow(['Complaint ID', 'Subject', 'Department', 'Status', 'Submitted At', 'Citizen Name'])
    
    user_profile = getattr(user, 'userprofile', None)
    
    if user_profile and user_profile.role == 'SUPER_ADMIN':
        grievances = Grievance.objects.all().select_related('department')
    elif user_profile and user_profile.role == 'OFFICER':
        grievances = Grievance.objects.filter(assigned_to=user).select_related('department')
    elif user_profile and user_profile.department:
        grievances = Grievance.objects.filter(department=user_profile.department).select_related('department')
    else:
        grievances = Grievance.objects.none()

    for g in grievances:
        writer.writerow([g.complaint_id, g.subject, g.department.name if g.department else 'N/A', g.status, g.submitted_at.strftime('%Y-%m-%d %H:%M'), g.citizen_name])
        
    return response

def export_users_csv(request):
    user = authenticate_via_token(request)
    if not user or not hasattr(user, 'userprofile') or user.userprofile.role != 'SUPER_ADMIN':
        return HttpResponseForbidden("Access Denied: Super Admin privileges required.")

    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="users_report.csv"'
    writer = csv.writer(response)
    writer.writerow(['Username', 'Email', 'Role', 'Department', 'Date Joined'])

    users = UserProfile.objects.select_related('user', 'department').all()
    for profile in users:
        writer.writerow([profile.user.username, profile.user.email, profile.role, profile.department.name if profile.department else 'N/A', profile.user.date_joined.strftime('%Y-%m-%d')])
    return response