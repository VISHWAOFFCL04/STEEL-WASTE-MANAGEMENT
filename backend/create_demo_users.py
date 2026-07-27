import os
import django

# Setup Django Environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth import get_user_model
from api.models import Department, Sensor, Task

User = get_user_model()

def create_users_and_data():
    # 1. Seed Demo Accounts
    demo_accounts = [
        {
            'username': 'admin', 
            'email': 'admin@steelwise.ai', 
            'password': 'admin123', 
            'role': 'Admin',
            'employee_id': 'EMP-001',
            'name': 'System Administrator',
            'status': 'Active',
            'active': True
        },
        {
            'username': 'manager', 
            'email': 'manager@steelwise.ai', 
            'password': 'manager123', 
            'role': 'Factory Manager',
            'employee_id': 'EMP-002',
            'name': 'Factory Manager',
            'status': 'Active',
            'active': True
        },
        {
            'username': 'officer', 
            'email': 'officer@steelwise.ai', 
            'password': 'officer123', 
            'role': 'Waste Officer',
            'employee_id': 'EMP-003',
            'name': 'Waste Officer',
            'status': 'Active',
            'active': True
        },
    ]
    
    print("Seeding evaluation operator accounts in MySQL database...")
    created_users = {}
    for acc in demo_accounts:
        user = User.objects.filter(username=acc['username']).first()
        if not user:
            user = User.objects.create_user(
                username=acc['username'],
                email=acc['email'],
                password=acc['password'],
                role=acc['role'],
                employee_id=acc['employee_id'],
                name=acc['name'],
                status=acc['status'],
                active=acc['active']
            )
            if acc['role'] == 'Admin':
                user.is_staff = True
                user.is_superuser = True
                user.save()
            print(f"Created user: {acc['username']} ({acc['role']})")
        else:
            user.set_password(acc['password'])
            user.email = acc['email']
            user.role = acc['role']
            user.employee_id = acc['employee_id']
            user.name = acc['name']
            user.status = acc['status']
            user.active = acc['active']
            if acc['role'] == 'Admin':
                user.is_staff = True
                user.is_superuser = True
            user.save()
            print(f"Reset password for: {acc['username']} ({acc['role']})")
        created_users[acc['username']] = user
        
    # 2. Seed Departments
    print("\nSeeding Department metadata...")
    melting_shop, _ = Department.objects.get_or_create(
        name="Steel Melting Shop",
        defaults={
            'description': "Electric Arc Furnaces and oxygen blasting melting zone.",
            'manager': created_users['manager']
        }
    )
    if melting_shop.manager != created_users['manager']:
        melting_shop.manager = created_users['manager']
        melting_shop.save()
        
    rolling_mill, _ = Department.objects.get_or_create(
        name="Rolling Mill",
        defaults={
            'description': "Hot rolling structural steel shaping and finishing line.",
            'manager': None
        }
    )
    
    # Link officer to Melting Shop
    officer_user = created_users['officer']
    officer_user.department = melting_shop
    officer_user.save()
    print("Departments initialized and demo officer linked.")

    # 3. Seed Sensors
    print("\nSeeding Sensor telemetry units...")
    Sensor.objects.get_or_create(
        name="Melting Slag Level Sensor-1",
        department=melting_shop,
        defaults={'status': 'Active', 'current_reading': 45.2}
    )
    Sensor.objects.get_or_create(
        name="Melting Scrap Level Sensor-2",
        department=melting_shop,
        defaults={'status': 'Active', 'current_reading': 12.8}
    )
    Sensor.objects.get_or_create(
        name="Rolling Mill Temp Sensor-A",
        department=rolling_mill,
        defaults={'status': 'Active', 'current_reading': 32.4}
    )
    Sensor.objects.get_or_create(
        name="Rolling Mill Oil Sensor-B",
        department=rolling_mill,
        defaults={'status': 'Active', 'current_reading': 120.0}
    )
    print("Sensors telemetry active.")

    # 4. Seed Tasks
    print("\nSeeding Operator Task Checklist...")
    from django.utils import timezone
    
    # Task 1: Unassigned Pending
    t1 = Task.objects.filter(title="Verify Slag Segregation").first()
    if not t1:
        Task.objects.create(
            title="Verify Slag Segregation",
            assigned_officer=None,
            department=melting_shop,
            description="Verify slag output weights conform to safety specifications.",
            status="Pending",
            assignment_status="Unassigned"
        )
    else:
        t1.assigned_officer = None
        t1.assignment_status = "Unassigned"
        t1.status = "Pending"
        t1.save()

    # Task 2: Assigned Completed (assigned by admin)
    t2 = Task.objects.filter(title="Contain hazardous coolant").first()
    if not t2:
        Task.objects.create(
            title="Contain hazardous coolant",
            assigned_officer=created_users['officer'],
            department=melting_shop,
            description="Clean overflow at roller coolant pump.",
            status="Completed",
            assignment_status="Assigned",
            assigned_by=created_users['admin'],
            assigned_at=timezone.now()
        )
    else:
        t2.assigned_officer = created_users['officer']
        t2.assignment_status = "Assigned"
        t2.status = "Completed"
        t2.assigned_by = created_users['admin']
        t2.assigned_at = timezone.now()
        t2.save()

    # Task 3: Unassigned Pending
    t3 = Task.objects.filter(title="Log morning scrap yield").first()
    if not t3:
        Task.objects.create(
            title="Log morning scrap yield",
            assigned_officer=None,
            department=melting_shop,
            description="Input production volumes for Morning shift.",
            status="Pending",
            assignment_status="Unassigned"
        )
    else:
        t3.assigned_officer = None
        t3.assignment_status = "Unassigned"
        t3.status = "Pending"
        t3.save()
        
    print("Tasks checklist dispatched.")

    print("\nDatabase seeding completed successfully.")

if __name__ == '__main__':
    create_users_and_data()
