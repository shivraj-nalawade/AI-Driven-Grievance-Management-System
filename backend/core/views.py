import csv
from django.http import HttpResponse
from django.contrib.auth.decorators import user_passes_test
from .models import Grievance, UserProfile
from django.core.cache import cache  # <--- Add this line

# Security helper remains the same
def is_superadmin(user):
    return user.is_authenticated and hasattr(user, 'userprofile') and user.userprofile.role == 'SUPER_ADMIN'

@user_passes_test(lambda u: u.is_staff)
def download_grievances_report(request):
    # check_cache = cache.get('test_performance')
    
    # if check_cache is None:
    #     # 2. If bucket is empty, fill it!
    #     print("DEBUG: Cache was EMPTY. Setting it now...")
    #     cache.set('test_performance', 'SATYA_CACHE_SUCCESS', 600)
    #     check_cache = "JUST_SET_NOW"
    # else:
    #     # 3. If bucket had data, we know caching is working!
    #     print(f"DEBUG: Cache HIT! Data is: {check_cache}")

    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="grievance_report.csv"'
    writer = csv.writer(response)
    
    writer.writerow(['Complaint ID', 'Subject', 'Department', 'Status', 'Submitted At', 'Citizen Name'])
    
    # 1. Fetch the user's profile
    user_profile = getattr(request.user, 'userprofile', None)
    
    # DEBUGGING PRINTS
    print(f"DEBUG: User logged in: {request.user.username}")
    print(f"DEBUG: User Role: {user_profile.role if user_profile else 'No Profile'}")
    
    # 2. THE CORRECTED FILTERING LOGIC
    if user_profile and user_profile.role == 'SUPER_ADMIN':
        # Super Admins see everything
        grievances = Grievance.objects.all().select_related('department')
        
    elif user_profile and user_profile.role == 'OFFICER':
        # ✅ UPDATED: Changed 'assigned_officer' to 'assigned_to'
        grievances = Grievance.objects.filter(assigned_to=request.user).select_related('department')
        
    elif user_profile and user_profile.department:
        # Fallback for department-wide access
        grievances = Grievance.objects.filter(department=user_profile.department).select_related('department')
    else:
        grievances = Grievance.objects.none()

    # 3. Write rows to CSV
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
            profile.user.date_joined.strftime('%Y-%m-%d')
        ])
    return response