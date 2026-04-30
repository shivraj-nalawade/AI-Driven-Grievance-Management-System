import random
from django.core.management.base import BaseCommand
from core.models import Department, Category, Grievance, UserProfile
from django.contrib.auth import get_user_model

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds the database with 1000 fake grievances for load testing'

    def handle(self, *args, **kwargs):
        self.stdout.write('Starting database seeding...')

        # 1. Ensure we have at least one department and category
        dept, _ = Department.objects.get_or_create(
            name='Load Test Dept', 
            slug='load-test', 
            default_resolution_days=10
        )
        cat, _ = Category.objects.get_or_create(
            name='General Issue', 
            department=dept
        )

        # 2. Get or create an officer to assign SOME grievances to
        officer_user, _ = User.objects.get_or_create(username='testofficer')
        
        statuses = ['SUBMITTED', 'UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']
        
        grievances_to_create = []

        self.stdout.write('Generating 1000 grievances... this might take a few seconds.')

        # 3. Build a massive list of 1000 grievances in memory
        for i in range(1000):
            grievance = Grievance(
                citizen_name=f'Citizen {i}',
                citizen_mobile=f'999000{str(i).zfill(4)}',
                subject=f'Auto Generated Load Test Issue #{i}',
                description='This is a heavily detailed description meant to take up database space for load testing purposes. ' * 5,
                department=dept,
                category=cat,
                status=random.choice(statuses),
                assigned_to=officer_user if random.choice([True, False]) else None
            )
            # We call save() manually here so your custom UUID logic runs
            grievance.save()
            
            if i % 100 == 0 and i > 0:
                self.stdout.write(f'Created {i} grievances...')

        self.stdout.write(self.style.SUCCESS('Successfully seeded 1000 grievances! 🚀'))