from django.contrib.auth.models import User
from .models import UserProfile, Grievance

def get_next_available_officer(department):
    """
    Implements Round-Robin Logic:
    1. Finds all officers in the given department.
    2. Checks who received the LAST assignment.
    3. Returns the NEXT officer in the list.
    """
    
    # 1. Get all active officers in this department, ordered by ID (to keep list stable)
    officers = User.objects.filter(
        userprofile__department=department,
        userprofile__role='OFFICER',
        userprofile__is_active=True
    ).order_by('id')

    if not officers.exists():
        return None

    # 2. Find the most recently assigned grievance in this department
    last_grievance = Grievance.objects.filter(
        department=department, 
        assigned_to__isnull=False
    ).order_by('-submitted_at').first()

    # 3. If no grievances exist yet, simply pick the first officer
    if not last_grievance:
        return officers.first()

    last_officer = last_grievance.assigned_to

    # 4. Find the index of the last officer and pick the next one
    # Convert QuerySet to a list to use index()
    officer_list = list(officers)
    
    try:
        current_index = officer_list.index(last_officer)
        # Modulo operator (%) allows us to loop back to the start (0) if we reach the end
        next_index = (current_index + 1) % len(officer_list)
        return officer_list[next_index]
    except ValueError:
        # If the last officer was deleted or moved, just start from the beginning
        return officer_list[0]

def auto_assign_grievance(grievance):
    """
    Main function to handle assignment.
    """
    if not grievance.department:
        return False, "Grievance has no department."

    officer = get_next_available_officer(grievance.department)
    
    if officer:
        grievance.assigned_to = officer
        grievance.save()
        return True, f"Assigned to {officer.username}"
    else:
        return False, "No officers available in this department."