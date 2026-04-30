import json
from django.test import TestCase, Client
from core.models import Department, Category, Grievance, UserProfile
from django.utils import timezone
from django.contrib.auth import get_user_model

User = get_user_model()

class GrievanceModelTests(TestCase):
    def setUp(self):
        # 1. Create a mock Department
        self.department = Department.objects.create(
            name='Water Supply',
            slug='water-supply',
            icon='water_drop',
            default_resolution_days=15 
        )
        
        # 2. Create a mock Category linked to the Department
        self.category = Category.objects.create(
            name='Pipeline Leak',
            department=self.department
        )

    def test_create_grievance_successful(self):
        grievance = Grievance.objects.create(
            citizen_name='Shivraj',
            citizen_mobile='9876543210',
            citizen_email='shivraj@example.com',
            subject='Massive leak in Sector 7',
            description='Water is flooding the main road.',
            department=self.department,
            category=self.category,
            status='SUBMITTED'
        )

        self.assertEqual(grievance.citizen_name, 'Shivraj')
        self.assertEqual(grievance.subject, 'Massive leak in Sector 7')
        self.assertEqual(grievance.department.name, 'Water Supply')
        self.assertEqual(grievance.category.name, 'Pipeline Leak')
        
        self.assertTrue(grievance.complaint_id.startswith('GRV-'))
        self.assertIsNotNone(grievance.deadline)

    def test_grievance_custom_managers(self):
        Grievance.objects.create(
            citizen_name='Atharava',
            citizen_mobile='1111111111',
            subject='Pending Issue',
            description='This should be counted as pending.',
            department=self.department,
            category=self.category,
            status='SUBMITTED' 
        )

        Grievance.objects.create(
            citizen_name='Aditya',
            citizen_mobile='2222222222',
            subject='Resolved Issue',
            description='This should be counted as resolved.',
            department=self.department,
            category=self.category,
            status='RESOLVED' 
        )

        pending_count = Grievance.objects.pending().count()
        resolved_count = Grievance.objects.resolved().count()

        self.assertEqual(pending_count, 1)
        self.assertEqual(resolved_count, 1)


class GraphQLAPITests(TestCase):
    def setUp(self):
        self.client = Client()
        self.user = User.objects.create_user(
            username='testadmin', 
            password='testpassword123'
        )

    def test_login_mutation_success(self):
        query = '''
        mutation {
          tokenAuth(username: "testadmin", password: "testpassword123") {
            token
          }
        }
        '''
        
        response = self.client.post(
            '/graphql/',
            data=json.dumps({'query': query}),
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 200)
        response_data = json.loads(response.content)
        self.assertIn('data', response_data)
        self.assertIsNotNone(response_data['data']['tokenAuth']['token'])


class GrievanceWorkflowIntegrationTests(TestCase):
    def setUp(self):
        self.client = Client()
        
        # 1. NEW: Create a Super Admin user and force the test client to log in!
        self.user = User.objects.create_user(username='admin', password='password123')
        UserProfile.objects.create(user=self.user, role='SUPER_ADMIN', mobile='1234567890')
        self.client.force_login(self.user)
        
        # 2. Setup the Database layer
        self.department = Department.objects.create(
            name='Roads & Traffic',
            slug='roads',
            default_resolution_days=10
        )
        self.category = Category.objects.create(
            name='Potholes',
            department=self.department
        )
        self.grievance = Grievance.objects.create(
            citizen_name='Shivraj Integration',
            citizen_mobile='9999999999',
            subject='Massive Pothole on Main St',
            description='Cars are getting stuck.',
            department=self.department,
            category=self.category,
            status='SUBMITTED'
        )

    def test_fetch_grievances_graphql_flow(self):
        # 3. Setup the API layer (Now using 'results'!)
        query = '''
        query {
          myGrievances {
            results {
              subject
              status
              department {
                name
              }
            }
          }
        }
        '''
        
        response = self.client.post(
            '/graphql/',
            data=json.dumps({'query': query}),
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 200)
        
        response_data = json.loads(response.content)
        self.assertIn('data', response_data)
        
        # Extract the list using 'results'
        api_grievances = response_data['data']['myGrievances']['results']
        
        # Verify the API pulled exactly what we put in the DB
        self.assertEqual(len(api_grievances), 1)
        self.assertEqual(api_grievances[0]['subject'], 'Massive Pothole on Main St')
        self.assertEqual(api_grievances[0]['department']['name'], 'Roads & Traffic')