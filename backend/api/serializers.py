from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Department, Sensor, Task, TaskAssignmentHistory, ProductionBatch, WastePrediction, WasteClassification, StrategyRecommendation

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    department_name = serializers.ReadOnlyField(source='department.name')

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'role', 'password', 'department', 'department_name', 'employee_id', 'name', 'mobile_number', 'status', 'active', 'created_at')
        extra_kwargs = {'password': {'write_only': True}, 'created_at': {'read_only': True}}

    def to_internal_value(self, data):
        # Make a mutable copy of data if it is QueryDict or dict to prevent immutability errors
        if hasattr(data, 'copy'):
            data = data.copy()
        else:
            data = dict(data)
            
        # Allow client to pass department as ID or as name string
        if 'department' in data and data['department']:
            val = data['department']
            if isinstance(val, int) or (isinstance(val, str) and val.isdigit()):
                dept_id = int(val)
                if not Department.objects.filter(id=dept_id).exists():
                    dept_name = f"Department {dept_id}"
                    dept = Department.objects.filter(name__iexact=dept_name).first()
                    if not dept:
                        dept = Department.objects.create(
                            name=dept_name,
                            description=f"Automatically created department {dept_id}"
                        )
                    data['department'] = dept.id
            elif isinstance(val, str) and val.strip() != "":
                cleaned_name = val.strip()
                dept = Department.objects.filter(name__iexact=cleaned_name).first()
                if not dept:
                    dept = Department.objects.create(
                        name=cleaned_name,
                        description=f"Automatically created {cleaned_name} department."
                    )
                data['department'] = dept.id
        return super().to_internal_value(data)

    def validate_role(self, value):
        if not value:
            return value
        cleaned_value = value.strip()
        if not cleaned_value:
            raise serializers.ValidationError("Role cannot be empty or only spaces.")
        
        # Prevent duplicate roles case-insensitively
        existing_roles = User.objects.values_list('role', flat=True).distinct()
        for existing in existing_roles:
            if existing.strip().lower() == cleaned_value.lower():
                return existing.strip()
        return cleaned_value

    def create(self, validated_data):
        employee_id = validated_data.get('employee_id')
        if not employee_id or employee_id.strip() == "":
            import random
            while True:
                candidate = f"EMP-{random.randint(1000, 9999)}"
                if not User.objects.filter(employee_id=candidate).exists():
                    employee_id = candidate
                    break

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            role=validated_data.get('role', 'Factory Manager'),
            department=validated_data.get('department'),
            employee_id=employee_id,
            name=validated_data.get('name') or validated_data['username'].capitalize(),
            mobile_number=validated_data.get('mobile_number', ''),
            status=validated_data.get('status', 'Active'),
            active=validated_data.get('active', True),
            password=validated_data['password']
        )
        return user

class DepartmentSerializer(serializers.ModelSerializer):
    manager_name = serializers.ReadOnlyField(source='manager.username')

    class Meta:
        model = Department
        fields = ('id', 'name', 'description', 'manager', 'manager_name')

class SensorSerializer(serializers.ModelSerializer):
    department_name = serializers.ReadOnlyField(source='department.name')

    class Meta:
        model = Sensor
        fields = ('id', 'name', 'status', 'department', 'department_name', 'current_reading')

class TaskAssignmentHistorySerializer(serializers.ModelSerializer):
    assigned_officer_name = serializers.ReadOnlyField(source='assigned_officer.username')
    assigned_by_name = serializers.ReadOnlyField(source='assigned_by.username')

    class Meta:
        model = TaskAssignmentHistory
        fields = ('id', 'assigned_officer', 'assigned_officer_name', 'assigned_by', 'assigned_by_name', 'assigned_at', 'notes')

class TaskSerializer(serializers.ModelSerializer):
    assigned_officer_name = serializers.ReadOnlyField(source='assigned_officer.username')
    assigned_by_name = serializers.ReadOnlyField(source='assigned_by.username')
    department_name = serializers.ReadOnlyField(source='department.name')
    assignment_history = TaskAssignmentHistorySerializer(many=True, read_only=True)

    class Meta:
        model = Task
        fields = (
            'id', 'title', 'description', 'assigned_officer', 'assigned_officer_name',
            'assigned_by', 'assigned_by_name', 'assigned_at', 'assignment_status',
            'department', 'department_name', 'status', 'created_at', 'assignment_history',
            'priority', 'due_date'
        )

class StrategyRecommendationSerializer(serializers.ModelSerializer):
    class Meta:

        model = StrategyRecommendation
        fields = '__all__'

class WasteClassificationSerializer(serializers.ModelSerializer):
    recommendation = StrategyRecommendationSerializer(read_only=True)

    class Meta:
        model = WasteClassification
        fields = ('id', 'class_label', 'confidence_score', 'classified_at', 'recommendation')

class WastePredictionSerializer(serializers.ModelSerializer):
    classification = WasteClassificationSerializer(read_only=True)

    class Meta:
        model = WastePrediction
        fields = ('id', 'steel_scrap_tonnes', 'slag_tonnes', 'dust_tonnes', 'oil_waste_liters', 'predicted_at', 'classification')

class ProductionBatchSerializer(serializers.ModelSerializer):
    operator_name = serializers.ReadOnlyField(source='operator.username')
    operator_role = serializers.ReadOnlyField(source='operator.role')
    department_name = serializers.ReadOnlyField(source='department.name')
    prediction = WastePredictionSerializer(read_only=True)

    class Meta:
        model = ProductionBatch
        fields = (
            'id', 'operator', 'operator_name', 'operator_role', 'department', 'department_name', 
            'material_type', 'material_grade', 'supplier', 'product_name', 'production_process', 
            'machine_used', 'quantity_tonnes', 'production_date', 'shift', 'factory_location',
            'created_at', 'prediction'
        )
        read_only_fields = ('operator',)

    def validate_material_type(self, value):
        if not value:
            return value
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Material type cannot be empty.")
        existing = ProductionBatch.objects.filter(material_type__iexact=cleaned).first()
        if existing:
            return existing.material_type
        return cleaned

    def validate_production_process(self, value):
        if not value:
            return value
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Production process cannot be empty.")
        existing = ProductionBatch.objects.filter(production_process__iexact=cleaned).first()
        if existing:
            return existing.production_process
        return cleaned
