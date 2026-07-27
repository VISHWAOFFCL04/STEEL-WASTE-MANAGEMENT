from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    ROLE_CHOICES = (
        ('Admin', 'Admin'),
        ('Factory Manager', 'Factory Manager'),
        ('Waste Officer', 'Waste Officer'),
    )
    role = models.CharField(max_length=50, default='Factory Manager')
    department = models.ForeignKey('Department', on_delete=models.SET_NULL, null=True, blank=True, related_name='officers')
    
    # Audit & registry fields
    employee_id = models.CharField(max_length=50, unique=True, null=True, blank=True)
    name = models.CharField(max_length=150, blank=True, null=True)
    mobile_number = models.CharField(max_length=20, blank=True, null=True)
    status = models.CharField(max_length=50, default='Active')
    active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)

    def __str__(self):
        return f"{self.username} ({self.role})"

class Department(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)
    manager = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='managed_department')

    def __str__(self):
        return self.name

class Sensor(models.Model):
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )
    name = models.CharField(max_length=100)
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Active')
    department = models.ForeignKey(Department, on_delete=models.CASCADE, related_name='sensors')
    current_reading = models.FloatField(default=0.0)

    def __str__(self):
        return f"{self.name} - {self.status} ({self.current_reading})"

class Task(models.Model):
    STATUS_CHOICES = (
        ('Pending', 'Pending'),
        ('Assigned', 'Assigned'),
        ('Completed', 'Completed'),
    )
    title = models.CharField(max_length=255)
    description = models.TextField()
    assigned_officer = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='tasks')
    department = models.ForeignKey(Department, on_delete=models.CASCADE, related_name='tasks')
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='Pending')
    created_at = models.DateTimeField(auto_now_add=True)
    
    # Manual assignment audit fields
    assigned_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_tasks')
    assigned_at = models.DateTimeField(null=True, blank=True)
    assignment_status = models.CharField(
        max_length=50, 
        choices=(('Unassigned', 'Unassigned'), ('Assigned', 'Assigned')), 
        default='Unassigned'
    )
    priority = models.CharField(
        max_length=50, 
        choices=(('Low', 'Low'), ('Medium', 'Medium'), ('High', 'High')), 
        default='Medium'
    )
    due_date = models.DateField(null=True, blank=True)

    def __str__(self):
        return f"{self.title} - {self.status}"

class TaskAssignmentHistory(models.Model):
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='assignment_history')
    assigned_officer = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='received_assignments_history')
    assigned_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='given_assignments_history')
    assigned_at = models.DateTimeField(auto_now_add=True)
    notes = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"Task {self.task_id} assigned to {self.assigned_officer} by {self.assigned_by} at {self.assigned_at}"


class ProductionBatch(models.Model):
    MATERIAL_TYPE_CHOICES = (
        ('Alloy Steel', 'Alloy Steel'),
        ('Carbon Steel', 'Carbon Steel'),
        ('Stainless Steel', 'Stainless Steel'),
    )
    PROCESS_CHOICES = (
        ('Electric Arc Melting', 'Electric Arc Melting'),
        ('Hot Rolling', 'Hot Rolling'),
        ('Continuous Casting', 'Continuous Casting'),
        ('Forging', 'Forging'),
    )
    SHIFT_CHOICES = (
        ('Morning', 'Morning'),
        ('Evening', 'Evening'),
        ('Night', 'Night'),
    )
    
    operator = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='batches')
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, blank=True, related_name='batches')
    material_type = models.CharField(max_length=100)
    material_grade = models.CharField(max_length=100)
    supplier = models.CharField(max_length=255)
    product_name = models.CharField(max_length=255)
    production_process = models.CharField(max_length=100)
    machine_used = models.CharField(max_length=100)
    quantity_tonnes = models.FloatField()
    production_date = models.DateField()
    shift = models.CharField(max_length=50, choices=SHIFT_CHOICES)
    factory_location = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Batch {self.id} - {self.product_name} ({self.quantity_tonnes}T)"

class WastePrediction(models.Model):
    batch = models.OneToOneField(ProductionBatch, on_delete=models.CASCADE, related_name='prediction')
    steel_scrap_tonnes = models.FloatField()
    slag_tonnes = models.FloatField()
    dust_tonnes = models.FloatField()
    oil_waste_liters = models.FloatField()
    predicted_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Prediction for Batch {self.batch.id}"

class WasteClassification(models.Model):
    CLASS_CHOICES = (
        ('Recycle', 'Recycle'),
        ('Reuse', 'Reuse'),
        ('Hazardous', 'Hazardous'),
        ('Dispose', 'Dispose'),
    )
    prediction = models.OneToOneField(WastePrediction, on_delete=models.CASCADE, related_name='classification')
    class_label = models.CharField(max_length=50, choices=CLASS_CHOICES)
    confidence_score = models.FloatField()
    classified_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Classification: {self.class_label} ({self.confidence_score * 100:.1f}%)"

class StrategyRecommendation(models.Model):
    PRIORITY_CHOICES = (
        ('High', 'High'),
        ('Medium', 'Medium'),
        ('Low', 'Low'),
    )
    classification = models.OneToOneField(WasteClassification, on_delete=models.CASCADE, related_name='recommendation')
    suggested_action = models.CharField(max_length=255)
    expected_revenue_inr = models.FloatField()
    cost_savings_inr = models.FloatField()
    carbon_saved_kg = models.FloatField()
    priority_level = models.CharField(max_length=50, choices=PRIORITY_CHOICES)
    recovery_rate_pct = models.FloatField()
    generated_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Recommendation for Class {self.classification.class_label} - Priority: {self.priority_level}"
