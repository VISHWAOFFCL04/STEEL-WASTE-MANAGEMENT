from django.test import TestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase
from api.models import Department, Task, TaskAssignmentHistory

User = get_user_model()

class WasteManagementSystemTests(APITestCase):
    def setUp(self):
        # Monkeypatch test client to bypass Python 3.14 template context copying bug
        self.client.store_rendered_templates = lambda *args, **kwargs: None

        # Create Admin user for system administration calls
        self.admin = User.objects.create_user(
            username='admin_test',
            email='admin@test.com',
            password='password123',
            role='Admin',
            employee_id='EMP-ADMIN'
        )
        
        # Create a default department
        self.dept_melting = Department.objects.create(
            name='Steel Melting Shop',
            description='Melting shop'
        )

    def get_jwt_token(self, username, password):
        url = reverse('login')
        response = self.client.post(url, {'username': username, 'password': password}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        return response.data['access']

    def test_waste_officer_workflow_and_scalability(self):
        # 1. Authenticate as Admin to register the employee
        token = self.get_jwt_token('admin_test', 'password123')
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + token)
        
        # 2. Register Waste Officer "Sam" in department "Production"
        # The serializer should automatically create "Production" department if it doesn't exist
        register_url = reverse('register')
        sam_data = {
            'username': 'sam',
            'name': 'Sam',
            'email': 'sam@test.com',
            'password': 'sam123',
            'role': 'Waste Officer',
            'department': 'Production',
            'employee_id': 'EMP-SAM',
            'status': 'Active',
            'active': True
        }
        response = self.client.post(register_url, sam_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Verify Sam is created and linked to the department "Production"
        sam = User.objects.get(username='sam')
        self.assertEqual(sam.name, 'Sam')
        self.assertEqual(sam.role, 'Waste Officer')
        self.assertEqual(sam.department.name, 'Production')
        self.assertEqual(sam.status, 'Active')
        self.assertTrue(sam.active)
        
        # 3. Verify Login works for the new officer
        sam_token = self.get_jwt_token('sam', 'sam123')
        self.assertIsNotNone(sam_token)
        
        # 4. Verify Officer appears in the Admin Dashboard stats
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + token) # Admin
        stats_url = reverse('dashboard_stats')
        response = self.client.get(stats_url, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Check that Sam is in the user list and officer list
        user_list = response.data['user_list']
        officer_list = response.data['officer_list']
        
        sam_in_users = any(u['username'] == 'sam' for u in user_list)
        sam_in_officers = any(o['username'] == 'sam' for o in officer_list)
        self.assertTrue(sam_in_users)
        self.assertTrue(sam_in_officers)
        
        # Find Sam in the officer list and verify his task counts are 0
        sam_stats = next(o for o in officer_list if o['username'] == 'sam')
        self.assertEqual(sam_stats['assigned_tasks'], 0)
        self.assertEqual(sam_stats['pending_tasks'], 0)
        self.assertEqual(sam_stats['completed_tasks'], 0)
        
        # 5. Verify Officer appears in the Assign Officer Search for "Production" department
        prod_dept = sam.department
        officers_url = reverse('department_officers', kwargs={'dept_id': prod_dept.id})
        
        # Search for "Sam"
        response = self.client.get(officers_url + '?search=Sam', format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['username'], 'sam')
        self.assertTrue(response.data[0]['is_available'])
        self.assertEqual(response.data[0]['availability_status'], 'Available')
        
        # 6. Verify Officer can receive tasks
        # Create a task for department "Production"
        task = Task.objects.create(
            title='Inspect Production slag',
            description='Check slag parameters',
            department=prod_dept,
            status='Pending',
            assignment_status='Unassigned'
        )
        
        # Assign the task to Sam
        task_url = reverse('task_detail', kwargs={'pk': task.id})
        assign_response = self.client.put(task_url, {'assigned_officer': sam.id}, format='json')
        self.assertEqual(assign_response.status_code, status.HTTP_200_OK)
        
        # Verify assignment in DB
        task.refresh_from_db()
        self.assertEqual(task.assigned_officer, sam)
        self.assertEqual(task.status, 'Assigned')
        self.assertEqual(task.assignment_status, 'Assigned')
        
        # 7. Verify Officer can log in and view assigned tasks
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + sam_token)
        tasks_url = reverse('task_list_create')
        tasks_response = self.client.get(tasks_url, format='json')
        self.assertEqual(tasks_response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(tasks_response.data), 1)
        self.assertEqual(tasks_response.data[0]['id'], task.id)
        
        # 8. SCALABILITY: Repeat test with multiple departments and multiple officers
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + token) # Admin
        
        departments_to_test = ['Finishing Mill', 'Furnace Control', 'Cooling System']
        for idx, dept_name in enumerate(departments_to_test):
            officer_username = f"officer_{idx}"
            officer_data = {
                'username': officer_username,
                'name': f"Officer {idx}",
                'email': f"officer_{idx}@test.com",
                'password': 'password123',
                'role': 'Waste Officer',
                'department': dept_name,
                'employee_id': f"EMP-TEST-{idx}",
                'status': 'Active',
                'active': True
            }
            # Register officer
            reg_resp = self.client.post(register_url, officer_data, format='json')
            self.assertEqual(reg_resp.status_code, status.HTTP_201_CREATED)
            
            # Verify officer exists and department is auto-created
            created_officer = User.objects.get(username=officer_username)
            self.assertEqual(created_officer.department.name, dept_name)
            
            # Test assignability
            dept_obj = created_officer.department
            dept_off_url = reverse('department_officers', kwargs={'dept_id': dept_obj.id})
            search_resp = self.client.get(dept_off_url + f'?search={officer_username}', format='json')
            self.assertEqual(search_resp.status_code, status.HTTP_200_OK)
            self.assertEqual(len(search_resp.data), 1)
            self.assertEqual(search_resp.data[0]['username'], officer_username)
            self.assertTrue(search_resp.data[0]['is_available'])
            
            # Assign a task to the officer
            created_task = Task.objects.create(
                title=f'Task for {dept_name}',
                description='Inspect',
                department=dept_obj,
                status='Pending',
                assignment_status='Unassigned'
            )
            created_task_url = reverse('task_detail', kwargs={'pk': created_task.id})
            assign_resp = self.client.put(created_task_url, {'assigned_officer': created_officer.id}, format='json')
            self.assertEqual(assign_resp.status_code, status.HTTP_200_OK)
            
            created_task.refresh_from_db()
            self.assertEqual(created_task.assigned_officer, created_officer)
