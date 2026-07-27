import os
import json
import csv
from datetime import datetime, date, timedelta
from django.shortcuts import get_object_or_404
from django.http import HttpResponse
from django.contrib.auth import authenticate, get_user_model
from django.db.models import Sum, Count, Q

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

# Report generation imports
from openpyxl import Workbook
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

from .models import (
    Department, Sensor, Task, ProductionBatch, 
    WastePrediction, WasteClassification, StrategyRecommendation,
    TaskAssignmentHistory
)
from .serializers import (
    UserSerializer, DepartmentSerializer, SensorSerializer, 
    TaskSerializer, ProductionBatchSerializer
)
from ml_module.predictor import predict_batch_waste
from ml_module.train import train_models

User = get_user_model()

# ==========================================
# AUTHENTICATION & USERS
# ==========================================

@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    """
    Endpoint to register a new system operator (Admin Only at policy level, but open for seeding/bootstrap).
    """
    serializer = UserSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def login_user(request):
    """
    Secure JWT authentication returning tokens and user scope.
    """
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response({'error': 'Please provide both username and password'}, status=status.HTTP_400_BAD_REQUEST)
        
    user = authenticate(username=username, password=password)
    if user is not None:
        refresh = RefreshToken.for_user(user)
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'role': user.role
            }
        })
    return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_users(request):
    """
    Retrieve listing of employees (Admin Only).
    """
    if request.user.role != 'Admin':
        return Response({'error': 'Access Denied. Admins Only.'}, status=status.HTTP_403_FORBIDDEN)
    users = User.objects.all().order_by('id')
    serializer = UserSerializer(users, many=True)
    return Response(serializer.data)

# ==========================================
# DEPARTMENTS (Admin Only CRUD)
# ==========================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def department_list_create(request):
    if request.method == 'GET':
        # Scoped listing: Officers and Managers see all departments, but can't edit
        depts = Department.objects.all().order_by('name')
        return Response(DepartmentSerializer(depts, many=True).data)
        
    elif request.method == 'POST':
        if request.user.role != 'Admin':
            return Response({'error': 'Access Denied. Admins Only.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = DepartmentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def department_detail(request, pk):
    dept = get_object_or_404(Department, pk=pk)
    
    if request.method == 'GET':
        return Response(DepartmentSerializer(dept).data)
        
    elif request.method == 'PUT':
        if request.user.role != 'Admin':
            return Response({'error': 'Access Denied. Admins Only.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = DepartmentSerializer(dept, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
    elif request.method == 'DELETE':
        if request.user.role != 'Admin':
            return Response({'error': 'Access Denied. Admins Only.'}, status=status.HTTP_403_FORBIDDEN)
        dept.delete()
        return Response({'message': 'Department deleted.'}, status=status.HTTP_200_OK)

# ==========================================
# SENSORS (Admin CRUD, Scoped reads for others)
# ==========================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def sensor_list_create(request):
    if request.method == 'GET':
        # Manager gets their own department sensors, Admin gets all
        if request.user.role == 'Factory Manager':
            dept = Department.objects.filter(manager=request.user).first()
            sensors = Sensor.objects.filter(department=dept) if dept else Sensor.objects.none()
        elif request.user.role == 'Waste Officer':
            # Officer sees sensors in departments where they have active tasks
            depts_assigned = Task.objects.filter(assigned_officer=request.user).values_list('department_id', flat=True)
            sensors = Sensor.objects.filter(department_id__in=depts_assigned)
        else:
            sensors = Sensor.objects.all()
        return Response(SensorSerializer(sensors, many=True).data)
        
    elif request.method == 'POST':
        if request.user.role != 'Admin':
            return Response({'error': 'Access Denied. Admins Only.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = SensorSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def sensor_detail(request, pk):
    if request.user.role != 'Admin':
        return Response({'error': 'Access Denied. Admins Only.'}, status=status.HTTP_403_FORBIDDEN)
    sensor = get_object_or_404(Sensor, pk=pk)
    
    if request.method == 'PUT':
        serializer = SensorSerializer(sensor, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
    elif request.method == 'DELETE':
        sensor.delete()
        return Response({'message': 'Sensor deleted.'}, status=status.HTTP_200_OK)

# ==========================================
# TASKS (Admin/Manager CRUD, Officer Update)
# ==========================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def task_list_create(request):
    if request.method == 'GET':
        # Officer gets own, Manager gets department tasks, Admin gets all
        if request.user.role == 'Waste Officer':
            tasks = Task.objects.filter(assigned_officer=request.user).order_by('-created_at')
        elif request.user.role == 'Factory Manager':
            dept = Department.objects.filter(manager=request.user).first()
            tasks = Task.objects.filter(department=dept).order_by('-created_at') if dept else Task.objects.none()
        else:
            tasks = Task.objects.all().order_by('-created_at')
        return Response(TaskSerializer(tasks, many=True).data)
        
    elif request.method == 'POST':
        if request.user.role not in ['Admin', 'Factory Manager']:
            return Response({'error': 'Access Denied. Managers or Admins only.'}, status=status.HTTP_403_FORBIDDEN)
            
        serializer = TaskSerializer(data=request.data)
        if serializer.is_valid():
            # If Manager, ensure task is assigned to their own department only
            if request.user.role == 'Factory Manager':
                dept = Department.objects.filter(manager=request.user).first()
                if not dept or serializer.validated_data['department'] != dept:
                    return Response({'error': 'Managers can only assign tasks to their own department.'}, status=status.HTTP_403_FORBIDDEN)
            
            # Remove all automatic officer assignment logic - tasks start Unassigned
            serializer.save(
                assigned_officer=None,
                assigned_by=None,
                assigned_at=None,
                assignment_status='Unassigned',
                status='Pending'
            )
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

def normalize_department_name(name):
    import re
    if not name:
        return ""
    # strip hidden characters, lower, replace multiple spaces with single space, strip leading/trailing spaces
    normalized = name.lower()
    normalized = re.sub(r'[\s\u200b-\u200d\ufeff\xa0]+', ' ', normalized)
    return normalized.strip()

def normalize_role_name(role):
    import re
    if not role:
        return ""
    role_lower = re.sub(r'[\s_\-]+', '', role.lower())
    if role_lower in ['officer', 'wasteofficer', 'waste_officer']:
        return "Waste Officer"
    if role_lower in ['manager', 'factorymanager', 'factory_manager']:
        return "Factory Manager"
    if role_lower in ['admin', 'administrator', 'systemadministrator']:
        return "Admin"
    return role

@api_view(['PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def task_detail(request, pk):
    task = get_object_or_404(Task, pk=pk)
    
    if request.method == 'PUT':
        # Waste Officer can ONLY update completion status
        if request.user.role == 'Waste Officer':
            if any(k in request.data for k in ['assigned_officer', 'assigned_by', 'assigned_at', 'assignment_status']):
                return Response({'error': 'Waste Officers are not permitted to change task assignments.'}, status=status.HTTP_403_FORBIDDEN)
            new_status = request.data.get('status')
            if new_status not in ['Pending', 'Assigned', 'Completed']:
                return Response({'error': 'Invalid status choice.'}, status=status.HTTP_400_BAD_REQUEST)
            task.status = new_status
            task.save()
            return Response(TaskSerializer(task).data)
            
        # Admin or Manager can modify task and assign/reassign
        elif request.user.role in ['Admin', 'Factory Manager']:
            if request.user.role == 'Factory Manager':
                dept = Department.objects.filter(manager=request.user).first()
                if task.department != dept:
                    return Response({'error': 'Access Denied. Outside your department.'}, status=status.HTTP_403_FORBIDDEN)
            
            # Manual assignment updates
            if 'assigned_officer' in request.data:
                from django.utils import timezone
                officer_id = request.data.get('assigned_officer')
                if officer_id is None:
                    print("--- Manual Assignment Audit (Unassigning) ---")
                    print("Employee Found: N/A")
                    print("Department Matched: N/A")
                    print("Role Matched: N/A")
                    print("Status Active: N/A")
                    print("Assignment Success")
                    # Unassigning task
                    task.assigned_officer = None
                    task.assignment_status = 'Unassigned'
                    task.status = 'Pending'
                    task.assigned_by = None
                    task.assigned_at = None
                    task.save()
                    TaskAssignmentHistory.objects.create(
                        task=task,
                        assigned_officer=None,
                        assigned_by=request.user,
                        notes="Task unassigned manually."
                    )
                else:
                    print("--- Manual Assignment Audit ---")
                    try:
                        officer_user = User.objects.get(id=officer_id)
                        print("Employee Found")
                    except User.DoesNotExist:
                        print("Validation Failed: Employee not found.")
                        return Response({'error': 'The selected employee could not be found in the registry.'}, status=status.HTTP_404_NOT_FOUND)
                    
                    # 1. Role validation & normalization
                    normalized_role = normalize_role_name(officer_user.role)
                    if normalized_role != 'Waste Officer':
                        print(f"Validation Failed: Employee role mismatch (Expected: Waste Officer, Found: {officer_user.role}).")
                        return Response({'error': f"Employee role mismatch. Tasks can only be assigned to employees with the 'Waste Officer' role. Selected employee has the role '{officer_user.role}'."}, status=status.HTTP_400_BAD_REQUEST)
                    print("Role Matched")
                    
                    # 2. Active status checks
                    if not officer_user.active or officer_user.status != 'Active' or not officer_user.is_active:
                        print(f"Validation Failed: Employee is inactive (active={officer_user.active}, status={officer_user.status}).")
                        return Response({'error': 'The selected Waste Officer is currently inactive. Please ensure their account is active and enabled before assigning tasks.'}, status=status.HTTP_400_BAD_REQUEST)
                    print("Status Active")
                    
                    # 3. Department validation & normalization
                    if not officer_user.department:
                        print("Validation Failed: Employee department is not set.")
                        return Response({'error': f"The selected Waste Officer is not assigned to any department. Please assign them to the '{task.department.name}' department first."}, status=status.HTTP_400_BAD_REQUEST)
                    
                    norm_emp_dept = normalize_department_name(officer_user.department.name)
                    norm_task_dept = normalize_department_name(task.department.name)
                    if norm_emp_dept != norm_task_dept:
                        print(f"Validation Failed: Employee department mismatch (Employee: '{officer_user.department.name}', Task: '{task.department.name}').")
                        return Response({'error': f"Employee department mismatch. The selected officer belongs to '{officer_user.department.name}', which does not match the task's department '{task.department.name}'. Waste Officers can only be assigned tasks in their own department."}, status=status.HTTP_400_BAD_REQUEST)
                    print("Department Matched")
                    
                    task.assigned_officer = officer_user
                    task.assignment_status = 'Assigned'
                    task.status = 'Assigned'
                    task.assigned_by = request.user
                    task.assigned_at = timezone.now()
                    task.save()
                    
                    print("Assignment Success")
                    # Create assignment log (Assignment History)
                    TaskAssignmentHistory.objects.create(
                        task=task,
                        assigned_officer=officer_user,
                        assigned_by=request.user,
                        notes=f"Task assigned to {officer_user.username} manually."
                    )
            
            serializer = TaskSerializer(task, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save(
                    assigned_officer=task.assigned_officer,
                    assignment_status=task.assignment_status,
                    status=task.status,
                    assigned_by=task.assigned_by,
                    assigned_at=task.assigned_at
                )
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
        return Response({'error': 'Unauthorized.'}, status=status.HTTP_403_FORBIDDEN)
        
    elif request.method == 'DELETE':
        if request.user.role not in ['Admin', 'Factory Manager']:
            return Response({'error': 'Unauthorized.'}, status=status.HTTP_403_FORBIDDEN)
        if request.user.role == 'Factory Manager':
            dept = Department.objects.filter(manager=request.user).first()
            if task.department != dept:
                return Response({'error': 'Access Denied. Outside your department.'}, status=status.HTTP_403_FORBIDDEN)
        task.delete()
        return Response({'message': 'Task deleted.'}, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def department_officers(request, dept_id):
    """
    List officers belonging to the specified department (Admin and Managers of that department).
    """
    dept = get_object_or_404(Department, id=dept_id)
    if request.user.role == 'Factory Manager':
        managed_dept = Department.objects.filter(manager=request.user).first()
        if not managed_dept or managed_dept.id != dept.id:
            return Response({'error': 'Access Denied. Outside your department scope.'}, status=status.HTTP_403_FORBIDDEN)
    elif request.user.role != 'Admin':
        return Response({'error': 'Access Denied.'}, status=status.HTTP_403_FORBIDDEN)

    search_query = request.query_params.get('search', '')
    
    # Query all Waste Officers in the system
    officers = User.objects.all()
    
    matching_officers = []
    for off in officers:
        if normalize_role_name(off.role) != 'Waste Officer':
            continue
            
        # Determine availability relative to the target department
        is_available = True
        status_msg = "Available"
        
        if not off.is_active or off.status == 'Disabled':
            is_available = False
            status_msg = "Account disabled"
        elif not off.active or off.status != 'Active':
            is_available = False
            status_msg = "Officer inactive"
        elif not off.department:
            is_available = False
            status_msg = "No department assigned"
        elif off.department.id != dept.id:
            is_available = False
            status_msg = f"Department mismatch (Assigned to {off.department.name})"
            
        matching_officers.append({
            'user_obj': off,
            'is_available': is_available,
            'availability_status': status_msg
        })
        
    # Apply search filter if query is provided (checks name, employee_id, username, email)
    if search_query:
        sq = search_query.lower()
        matching_officers = [
            item for item in matching_officers 
            if sq in item['user_obj'].username.lower() or 
               sq in (item['user_obj'].name or '').lower() or 
               sq in (item['user_obj'].employee_id or '').lower() or 
               sq in item['user_obj'].email.lower()
        ]
        
    # Sort alphabetically by name or username
    matching_officers.sort(key=lambda x: (x['user_obj'].name or x['user_obj'].username).lower())
    
    # Serialize and attach annotations
    data = []
    for item in matching_officers:
        off = item['user_obj']
        serializer = UserSerializer(off)
        off_data = serializer.data
        off_data['is_available'] = item['is_available']
        off_data['availability_status'] = item['availability_status']
        data.append(off_data)
        
    return Response(data)


# ==========================================
# PRODUCTION LOGS (RBAC Filtered)
# ==========================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def production_list_create(request):
    if request.method == 'GET':
        # Admin sees everything, Manager sees their department, Officer sees their logged batches
        if request.user.role == 'Admin':
            batches = ProductionBatch.objects.all().order_by('-created_at')
        elif request.user.role == 'Factory Manager':
            dept = Department.objects.filter(manager=request.user).first()
            batches = ProductionBatch.objects.filter(department=dept).order_by('-created_at') if dept else ProductionBatch.objects.none()
        else: # Waste Officer
            batches = ProductionBatch.objects.filter(operator=request.user).order_by('-created_at')
            
        serializer = ProductionBatchSerializer(batches, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        # Officers and Managers can log production, but Officers are scoped to assigned areas
        serializer = ProductionBatchSerializer(data=request.data)
        if serializer.is_valid():
            # If Manager, force batch to their assigned department
            if request.user.role == 'Factory Manager':
                dept = Department.objects.filter(manager=request.user).first()
                if not dept:
                    return Response({'error': 'You must be assigned to a department to log production.'}, status=status.HTTP_403_FORBIDDEN)
                batch = serializer.save(operator=request.user, department=dept)
            else:
                batch = serializer.save(operator=request.user)
            
            # Run Predictor & LDA Classifier
            try:
                ml_results = predict_batch_waste(
                    material_type=batch.material_type,
                    material_grade=batch.material_grade,
                    production_process=batch.production_process,
                    machine_used=batch.machine_used,
                    quantity_tonnes=batch.quantity_tonnes
                )
                
                pred = WastePrediction.objects.create(
                    batch=batch,
                    steel_scrap_tonnes=ml_results['prediction']['steel_scrap_tonnes'],
                    slag_tonnes=ml_results['prediction']['slag_tonnes'],
                    dust_tonnes=ml_results['prediction']['dust_tonnes'],
                    oil_waste_liters=ml_results['prediction']['oil_waste_liters']
                )
                
                clf = WasteClassification.objects.create(
                    prediction=pred,
                    class_label=ml_results['classification']['class_label'],
                    confidence_score=ml_results['classification']['confidence_score']
                )
                
                StrategyRecommendation.objects.create(
                    classification=clf,
                    suggested_action=ml_results['recommendation']['suggested_action'],
                    expected_revenue_inr=ml_results['recommendation']['expected_revenue_inr'],
                    cost_savings_inr=ml_results['recommendation']['cost_savings_inr'],
                    carbon_saved_kg=ml_results['recommendation']['carbon_saved_kg'],
                    priority_level=ml_results['recommendation']['priority_level'],
                    recovery_rate_pct=ml_results['recommendation']['recovery_rate_pct']
                )
                
                full_batch = ProductionBatch.objects.get(id=batch.id)
                return Response(ProductionBatchSerializer(full_batch).data, status=status.HTTP_201_CREATED)
                
            except Exception as e:
                batch.delete()
                return Response({'error': f'ML Inference crash: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
                
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_production_batch(request, pk):
    """
    Delete a production batch from the system (Admin or Factory Manager only).
    """
    if request.user.role == 'Waste Officer':
        return Response({'error': 'Unauthorized. Waste Officers cannot delete logs.'}, status=status.HTTP_403_FORBIDDEN)
        
    batch = get_object_or_404(ProductionBatch, pk=pk)
    
    # Manager can only delete inside their assigned department
    if request.user.role == 'Factory Manager':
        dept = Department.objects.filter(manager=request.user).first()
        if batch.department != dept:
            return Response({'error': 'Access Denied. Outside your department scope.'}, status=status.HTTP_403_FORBIDDEN)
            
    batch.delete()
    return Response({'message': 'Production record successfully deleted.'}, status=status.HTTP_200_OK)

# ==========================================
# ROLE-BASED DASHBOARD STATISTICS
# ==========================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    role = request.user.role
    
    # ---------------- ADMIN ROLE DASHBOARD ----------------
    if role == 'Admin':
        total_departments = Department.objects.count()
        total_managers = User.objects.filter(role='Factory Manager').count()
        total_officers = User.objects.filter(role='Waste Officer').count()
        total_users = User.objects.count()
        active_users_count = User.objects.filter(active=True, status='Active', is_active=True).count()
        inactive_users_count = User.objects.exclude(active=True, status='Active', is_active=True).count()
        active_sensors = Sensor.objects.filter(status='Active').count()
        
        preds = WastePrediction.objects.all()
        total_scrap = preds.aggregate(Sum('steel_scrap_tonnes'))['steel_scrap_tonnes__sum'] or 0.0
        total_slag = preds.aggregate(Sum('slag_tonnes'))['slag_tonnes__sum'] or 0.0
        total_dust = preds.aggregate(Sum('dust_tonnes'))['dust_tonnes__sum'] or 0.0
        total_waste_tonnes = total_scrap + total_slag + total_dust
        
        recs = StrategyRecommendation.objects.all()
        carbon_saved = recs.aggregate(Sum('carbon_saved_kg'))['carbon_saved_kg__sum'] or 0.0
        revenue = recs.aggregate(Sum('expected_revenue_inr'))['expected_revenue_inr__sum'] or 0.0
        cost_saved = recs.aggregate(Sum('cost_savings_inr'))['cost_savings_inr__sum'] or 0.0
        
        # Detailed Lists for Expandable Cards
        all_users = User.objects.all().order_by('id')
        user_list_data = []
        for u in all_users:
            user_list_data.append({
                'employee_id': u.employee_id or 'N/A',
                'name': u.name or u.username.capitalize(),
                'username': u.username,
                'role': u.role,
                'department': u.department.name if u.department else 'N/A',
                'status': u.status,
                'email': u.email or 'N/A',
                'mobile_number': u.mobile_number or 'N/A',
                'created_at': u.created_at.strftime('%Y-%m-%d %H:%M') if u.created_at else 'N/A'
            })
            
        managers = User.objects.filter(role='Factory Manager').order_by('id')
        manager_list_data = []
        for m in managers:
            manager_list_data.append({
                'name': m.name or m.username.capitalize(),
                'username': m.username,
                'department': m.department.name if m.department else 'N/A',
                'status': m.status
            })
            
        officers = User.objects.filter(role='Waste Officer').order_by('id')
        officer_list_data = []
        for o in officers:
            tasks_o = o.tasks.all()
            assigned_cnt = tasks_o.filter(status='Assigned').count()
            pending_cnt = tasks_o.filter(status='Pending').count()
            completed_cnt = tasks_o.filter(status='Completed').count()
            officer_list_data.append({
                'name': o.name or o.username.capitalize(),
                'username': o.username,
                'department': o.department.name if o.department else 'N/A',
                'active_status': 'Active' if (o.active and o.status == 'Active' and o.is_active) else 'Inactive',
                'assigned_tasks': assigned_cnt,
                'pending_tasks': pending_cnt,
                'completed_tasks': completed_cnt
            })
            
        # Line trends (evaluated lists)
        recent_batches = ProductionBatch.objects.all().order_by('-production_date')[:7]
        trends_list = []
        for b in reversed(list(recent_batches)):
            b_scrap = b.prediction.steel_scrap_tonnes if hasattr(b, 'prediction') else 0.0
            b_slag = b.prediction.slag_tonnes if hasattr(b, 'prediction') else 0.0
            trends_list.append({
                'date': b.production_date.strftime('%Y-%m-%d'),
                'production': b.quantity_tonnes,
                'waste': round(b_scrap + b_slag, 2)
            })
            
        class_counts = WasteClassification.objects.values('class_label').annotate(count=Count('id'))
        distribution = [{'name': c['class_label'], 'value': c['count']} for c in class_counts]
        
        return Response({
            'role': 'Admin',
            'kpi': {
                'total_waste_collected_tonnes': round(total_waste_tonnes, 1),
                'total_departments': total_departments,
                'total_managers': total_managers,
                'total_waste_officers': total_officers,
                'total_users': total_users,
                'active_users': active_users_count,
                'inactive_users': inactive_users_count,
                'active_sensors': active_sensors,
                'carbon_saved_kg': round(carbon_saved, 1),
                'revenue_inr': round(revenue, 2),
                'cost_saved_inr': round(cost_saved, 2)
            },
            'user_list': user_list_data,
            'manager_list': manager_list_data,
            'officer_list': officer_list_data,
            'trends': trends_list,
            'distribution': distribution,
            'insights': [
                "Overall production and waste index are within target Industry 4.0 safety tolerances.",
                f"Sensors monitoring active: {active_sensors} node feeds synchronizing.",
                f"Mitigation yield offset: {carbon_saved:.0f} kg carbon credits logged."
            ]
        })
        
    # ---------------- MANAGER ROLE DASHBOARD ----------------
    elif role == 'Factory Manager':
        dept = Department.objects.filter(manager=request.user).first()
        if not dept:
            return Response({
                'role': 'Factory Manager',
                'unassigned': True,
                'error': 'You have not been assigned to a department yet. Please contact an Administrator.'
            })
            
        # Filter batches logged in this department
        dept_batches = ProductionBatch.objects.filter(department=dept)
        
        # Scoped metrics
        today = date.today()
        waste_today = dept_batches.filter(production_date=today).aggregate(Sum('prediction__steel_scrap_tonnes')).get('prediction__steel_scrap_tonnes__sum') or 0.0
        
        # Weekly & Monthly summaries
        last_week = today - timedelta(days=7)
        last_month = today - timedelta(days=30)
        waste_weekly = dept_batches.filter(production_date__gte=last_week).aggregate(Sum('prediction__steel_scrap_tonnes')).get('prediction__steel_scrap_tonnes__sum') or 0.0
        waste_monthly = dept_batches.filter(production_date__gte=last_month).aggregate(Sum('prediction__steel_scrap_tonnes')).get('prediction__steel_scrap_tonnes__sum') or 0.0
        
        # Department sensors
        dept_sensors = Sensor.objects.filter(department=dept)
        sensors_serializer = SensorSerializer(dept_sensors, many=True)
        
        # Pending/Assigned (non-completed) tasks in department
        pending_tasks = Task.objects.filter(department=dept).exclude(status='Completed')
        tasks_serializer = TaskSerializer(pending_tasks, many=True)
        
        # Scoped trends
        recent_dept_batches = dept_batches.order_by('-production_date')[:7]
        trends_list = []
        for b in reversed(list(recent_dept_batches)):
            b_scrap = b.prediction.steel_scrap_tonnes if hasattr(b, 'prediction') else 0.0
            b_slag = b.prediction.slag_tonnes if hasattr(b, 'prediction') else 0.0
            trends_list.append({
                'date': b.production_date.strftime('%Y-%m-%d'),
                'production': b.quantity_tonnes,
                'waste': round(b_scrap + b_slag, 2)
            })
            
        return Response({
            'role': 'Factory Manager',
            'department': {
                'name': dept.name,
                'description': dept.description
            },
            'kpi': {
                'waste_collected_today_tonnes': round(waste_today, 1),
                'waste_weekly_tonnes': round(waste_weekly, 1),
                'waste_monthly_tonnes': round(waste_monthly, 1),
                'pending_tasks_count': pending_tasks.count(),
                'active_sensors_count': dept_sensors.filter(status='Active').count()
            },
            'sensors': sensors_serializer.data,
            'tasks': tasks_serializer.data,
            'trends': trends_list
        })
        
    # ---------------- WASTE OFFICER ROLE DASHBOARD ----------------
    else: # Waste Officer
        # Today's tasks checklist
        officer_tasks = Task.objects.filter(assigned_officer=request.user).order_by('-created_at')
        tasks_serializer = TaskSerializer(officer_tasks, many=True)
        
        # Scoped officer sensors
        depts = Task.objects.filter(assigned_officer=request.user).values_list('department_id', flat=True)
        officer_sensors = Sensor.objects.filter(department_id__in=depts)
        sensors_serializer = SensorSerializer(officer_sensors, many=True)
        
        # Officer logging aggregates
        officer_batches = ProductionBatch.objects.filter(operator=request.user)
        total_logged = officer_batches.aggregate(Sum('quantity_tonnes'))['quantity_tonnes__sum'] or 0.0
        
        pending_count = officer_tasks.exclude(status='Completed').count()
        completed_count = officer_tasks.filter(status='Completed').count()
        
        return Response({
            'role': 'Waste Officer',
            'tasks': tasks_serializer.data,
            'sensors': sensors_serializer.data,
            'kpi': {
                'pending_tasks_count': pending_count,
                'completed_tasks_count': completed_count,
                'personal_logged_tonnes': round(total_logged, 1)
            }
        })

# ==========================================
# SYSTEM MANAGEMENT & EXPORTS
# ==========================================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_dataset(request):
    if request.user.role != 'Admin':
        return Response({'error': 'Only Administrators can access dataset controls.'}, status=status.HTTP_403_FORBIDDEN)
    file_obj = request.FILES.get('file')
    if not file_obj:
        return Response({'error': 'No file uploaded'}, status=status.HTTP_400_BAD_REQUEST)
    if not file_obj.name.endswith('.csv'):
        return Response({'error': 'Invalid format. Only CSV files supported.'}, status=status.HTTP_400_BAD_REQUEST)
        
    dataset_dir = os.path.join(os.path.dirname(__file__), '../../dataset')
    os.makedirs(dataset_dir, exist_ok=True)
    file_path = os.path.join(dataset_dir, 'steel_waste_data.csv')
    with open(file_path, 'wb+') as destination:
        for chunk in file_obj.chunks():
            destination.write(chunk)
    return Response({'message': 'Dataset successfully uploaded.'})

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def retrain_model(request):
    if request.user.role != 'Admin':
        return Response({'error': 'Only Administrators can trigger model retraining.'}, status=status.HTTP_403_FORBIDDEN)
    try:
        train_models()
        from ml_module import predictor
        predictor._scaler = None
        predictor._regressor = None
        predictor._classifier = None
        predictor.load_models()
        return Response({'message': 'Models successfully retrained.'})
    except Exception as e:
        return Response({'error': f'Retraining crash: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([AllowAny])
def export_reports(request):
    # Direct browser window token check
    token_str = request.query_params.get('token')
    if not token_str:
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token_str = auth_header.split(' ')[1]
            
    if not token_str:
        return Response({'error': 'Authentication credentials were not provided.'}, status=status.HTTP_401_UNAUTHORIZED)
        
    try:
        from rest_framework_simplejwt.authentication import JWTAuthentication
        jwt_auth = JWTAuthentication()
        validated_token = jwt_auth.get_validated_token(token_str)
        user = jwt_auth.get_user(validated_token)
        request.user = user
    except Exception:
        return Response({'error': 'Invalid or expired token.'}, status=status.HTTP_401_UNAUTHORIZED)

    # Scoped exports based on user roles
    if request.user.role == 'Admin':
        batches = ProductionBatch.objects.all().order_by('-created_at')
    elif request.user.role == 'Factory Manager':
        dept = Department.objects.filter(manager=request.user).first()
        batches = ProductionBatch.objects.filter(department=dept).order_by('-created_at') if dept else ProductionBatch.objects.none()
    else: # Waste Officer can only export their own task history reports
        batches = ProductionBatch.objects.filter(operator=request.user).order_by('-created_at')

    rep_format = request.query_params.get('file_format', request.query_params.get('format', 'pdf'))
    
    if rep_format == 'excel':
        response = HttpResponse(content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
        response['Content-Disposition'] = f'attachment; filename="SteelWise_Report_{datetime.now().strftime("%Y%m%d")}.xlsx"'
        wb = Workbook()
        ws = wb.active
        ws.title = "Waste Reports"
        headers = [
            'Batch ID', 'Date', 'Material Type', 'Grade', 'Process', 
            'Quantity (T)', 'Scrap (T)', 'Slag (T)', 'Dust (T)', 
            'Oil (L)', 'Class', 'Action', 'Revenue (INR)'
        ]
        ws.append(headers)
        
        for b in batches:
            scrap = b.prediction.steel_scrap_tonnes if hasattr(b, 'prediction') else 0
            slag = b.prediction.slag_tonnes if hasattr(b, 'prediction') else 0
            dust = b.prediction.dust_tonnes if hasattr(b, 'prediction') else 0
            oil = b.prediction.oil_waste_liters if hasattr(b, 'prediction') else 0
            p_class = b.prediction.classification.class_label if hasattr(b, 'prediction') and hasattr(b.prediction, 'classification') else "N/A"
            action = b.prediction.classification.recommendation.suggested_action if hasattr(b, 'prediction') and hasattr(b.prediction, 'classification') and hasattr(b.prediction.classification, 'recommendation') else "N/A"
            rev = b.prediction.classification.recommendation.expected_revenue_inr if hasattr(b, 'prediction') and hasattr(b.prediction, 'classification') and hasattr(b.prediction.classification, 'recommendation') else 0
            
            ws.append([
                b.id, b.production_date.strftime('%Y-%m-%d'), b.material_type, b.material_grade,
                b.production_process, b.quantity_tonnes, scrap, slag, dust, oil, p_class, action, rev
            ])
        wb.save(response)
        return response

    else: # PDF
        response = HttpResponse(content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="SteelWise_Report_{datetime.now().strftime("%Y%m%d")}.pdf"'
        doc = SimpleDocTemplate(response, pagesize=letter, rightMargin=30, leftMargin=30, topMargin=30, bottomMargin=30)
        styles = getSampleStyleSheet()
        
        title_style = ParagraphStyle(
            name='TitleStyle',
            parent=styles['Heading1'],
            fontSize=22,
            textColor=colors.HexColor('#0f172a'),
            spaceAfter=15
        )
        body_style = ParagraphStyle(name='BodyStyle', parent=styles['Normal'], fontSize=10, spaceAfter=8)
        
        story = []
        story.append(Paragraph("SteelWise-AI: Sustainability & Waste Analytics Report", title_style))
        story.append(Paragraph(f"Scope: {request.user.role} Report View | Date: {datetime.now().strftime('%Y-%m-%d')}", body_style))
        story.append(Spacer(1, 15))
        
        table_data = [['ID', 'Date', 'Material', 'Qty(T)', 'Scrap(T)', 'Slag(T)', 'Class', 'Revenue']]
        for b in batches[:15]:
            scrap = b.prediction.steel_scrap_tonnes if hasattr(b, 'prediction') else 0
            slag = b.prediction.slag_tonnes if hasattr(b, 'prediction') else 0
            p_class = b.prediction.classification.class_label if hasattr(b, 'prediction') and hasattr(b.prediction, 'classification') else "N/A"
            rev = b.prediction.classification.recommendation.expected_revenue_inr if hasattr(b, 'prediction') and hasattr(b.prediction, 'classification') and hasattr(b.prediction.classification, 'recommendation') else 0
            
            table_data.append([
                str(b.id),
                b.production_date.strftime('%m-%d'),
                b.material_type.split()[0] if b.material_type.split() else b.material_type,
                f"{b.quantity_tonnes:.1f}",
                f"{scrap:.2f}",
                f"{slag:.2f}",
                p_class,
                f"Rs.{int(rev)}"
            ])
            
        t = Table(table_data, colWidths=[30, 50, 80, 50, 55, 55, 60, 60])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1e293b')),
            ('TEXTCOLOR', (0,0), (-1,0), colors.whitesmoke),
            ('ALIGN', (0,0), (-1,-1), 'CENTER'),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('FONTSIZE', (0,0), (-1,0), 10),
            ('BOTTOMPADDING', (0,0), (-1,0), 6),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.HexColor('#f8fafc'), colors.white]),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#cbd5e1')),
            ('FONTSIZE', (0,1), (-1,-1), 9),
        ]))
        story.append(t)
        doc.build(story)
        return response

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_roles(request):
    roles = list(User.objects.values_list('role', flat=True).distinct())
    default_roles = ['Admin', 'Factory Manager', 'Waste Officer']
    for r in default_roles:
        if r not in roles:
            roles.append(r)
    roles = [r.strip() for r in roles if r and r.strip()]
    seen = set()
    unique_roles = []
    for r in roles:
        r_lower = r.lower()
        if r_lower not in seen:
            seen.add(r_lower)
            unique_roles.append(r)
    return Response(unique_roles)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def production_metadata(request):
    default_materials = ['Carbon Steel', 'Alloy Steel', 'Stainless Steel']
    default_processes = ['Electric Arc Melting', 'Hot Rolling', 'Continuous Casting', 'Forging']
    
    db_materials = list(ProductionBatch.objects.values_list('material_type', flat=True).distinct())
    db_processes = list(ProductionBatch.objects.values_list('production_process', flat=True).distinct())
    
    materials = default_materials + [m for m in db_materials if m]
    cleaned_materials = []
    seen = set()
    for m in materials:
        m_strip = m.strip()
        if m_strip and m_strip.lower() not in seen:
            seen.add(m_strip.lower())
            cleaned_materials.append(m_strip)
            
    processes = default_processes + [p for p in db_processes if p]
    cleaned_processes = []
    seen_proc = set()
    for p in processes:
        p_strip = p.strip()
        if p_strip and p_strip.lower() not in seen_proc:
            seen_proc.add(p_strip.lower())
            cleaned_processes.append(p_strip)
            
    return Response({
        'material_types': cleaned_materials,
        'production_processes': cleaned_processes
    })

@api_view(['GET'])
@permission_classes([AllowAny])
def export_tasks(request):
    token_str = request.query_params.get('token')
    if not token_str:
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token_str = auth_header.split(' ')[1]
            
    if not token_str:
        return Response({'error': 'Authentication credentials were not provided.'}, status=status.HTTP_401_UNAUTHORIZED)
        
    try:
        from rest_framework_simplejwt.authentication import JWTAuthentication
        jwt_auth = JWTAuthentication()
        validated_token = jwt_auth.get_validated_token(token_str)
        user = jwt_auth.get_user(validated_token)
        request.user = user
    except Exception:
        return Response({'error': 'Invalid or expired token.'}, status=status.HTTP_401_UNAUTHORIZED)

    if request.user.role == 'Admin':
        tasks = Task.objects.all().order_by('-created_at')
    elif request.user.role == 'Factory Manager':
        dept = Department.objects.filter(manager=request.user).first()
        tasks = Task.objects.filter(department=dept).order_by('-created_at') if dept else Task.objects.none()
    else:
        tasks = Task.objects.filter(assigned_officer=request.user).order_by('-created_at')

    rep_format = request.query_params.get('file_format', request.query_params.get('format', 'pdf'))
    
    if rep_format == 'excel':
        response = HttpResponse(content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
        response['Content-Disposition'] = f'attachment; filename="SteelWise_Tasks_{datetime.now().strftime("%Y%m%d")}.xlsx"'
        wb = Workbook()
        ws = wb.active
        ws.title = "Tasks Registry"
        headers = [
            'Task ID', 'Task Name', 'Description', 'Department', 
            'Assigned Officer', 'Priority', 'Status', 'Due Date', 'Created Date'
        ]
        ws.append(headers)
        
        for t in tasks:
            assigned_off = t.assigned_officer.username if t.assigned_officer else "Unassigned"
            priority_val = getattr(t, 'priority', 'Medium')
            due_date_val = t.due_date.strftime('%Y-%m-%d') if getattr(t, 'due_date', None) else "N/A"
            ws.append([
                t.id, t.title, t.description, t.department.name,
                assigned_off, priority_val, t.status, due_date_val, t.created_at.strftime('%Y-%m-%d %H:%M')
            ])
        wb.save(response)
        return response
        
    else: # PDF
        response = HttpResponse(content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="SteelWise_Tasks_{datetime.now().strftime("%Y%m%d")}.pdf"'
        doc = SimpleDocTemplate(response, pagesize=letter, rightMargin=30, leftMargin=30, topMargin=30, bottomMargin=30)
        styles = getSampleStyleSheet()
        
        title_style = ParagraphStyle(
            name='TitleStyle',
            parent=styles['Heading1'],
            fontSize=22,
            textColor=colors.HexColor('#0f172a'),
            spaceAfter=15
        )
        body_style = ParagraphStyle(name='BodyStyle', parent=styles['Normal'], fontSize=10, spaceAfter=8)
        
        story = []
        story.append(Paragraph("SteelWise-AI: Department Tasks Registry", title_style))
        story.append(Paragraph(f"Scope: {request.user.role} Report View | Date: {datetime.now().strftime('%Y-%m-%d')}", body_style))
        story.append(Spacer(1, 15))
        
        table_data = [['ID', 'Task Name', 'Department', 'Assigned Officer', 'Priority', 'Status', 'Due Date']]
        for t in tasks:
            assigned_off = t.assigned_officer.username if t.assigned_officer else "Unassigned"
            priority_val = getattr(t, 'priority', 'Medium')
            due_date_val = t.due_date.strftime('%Y-%m-%d') if getattr(t, 'due_date', None) else "N/A"
            table_data.append([
                str(t.id),
                t.title,
                t.department.name,
                assigned_off,
                priority_val,
                t.status,
                due_date_val
            ])
            
        t_table = Table(table_data, colWidths=[30, 130, 90, 90, 50, 70, 70])
        t_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1e293b')),
            ('TEXTCOLOR', (0,0), (-1,0), colors.whitesmoke),
            ('ALIGN', (0,0), (-1,-1), 'CENTER'),
            ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
            ('FONTSIZE', (0,0), (-1,0), 10),
            ('BOTTOMPADDING', (0,0), (-1,0), 6),
            ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.HexColor('#f8fafc'), colors.white]),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#cbd5e1')),
            ('FONTSIZE', (0,1), (-1,-1), 9),
        ]))
        story.append(t_table)
        doc.build(story)
        return response
