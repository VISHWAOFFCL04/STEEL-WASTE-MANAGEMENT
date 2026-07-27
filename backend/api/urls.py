from django.urls import path
from . import views

urlpatterns = [
    # Auth & Users
    path('auth/register/', views.register_user, name='register'),
    path('auth/login/', views.login_user, name='login'),
    path('auth/users/', views.list_users, name='list_users'),
    
    # Departments
    path('departments/', views.department_list_create, name='department_list_create'),
    path('departments/<int:pk>/', views.department_detail, name='department_detail'),
    path('departments/<int:dept_id>/officers/', views.department_officers, name='department_officers'),
    
    # Sensors
    path('sensors/', views.sensor_list_create, name='sensor_list_create'),
    path('sensors/<int:pk>/', views.sensor_detail, name='sensor_detail'),
    
    # Tasks
    path('tasks/', views.task_list_create, name='task_list_create'),
    path('tasks/<int:pk>/', views.task_detail, name='task_detail'),
    
    # Production logs & stats
    path('production/', views.production_list_create, name='production_list_create'),
    path('production/<int:pk>/', views.delete_production_batch, name='delete_production_batch'),
    path('dashboard/stats/', views.dashboard_stats, name='dashboard_stats'),
    
    # Dataset controls
    path('dataset/upload/', views.upload_dataset, name='upload_dataset'),
    path('dataset/retrain/', views.retrain_model, name='retrain_model'),
    
    # Exports
    path('reports/export/', views.export_reports, name='export_reports'),
    path('tasks/export/', views.export_tasks, name='export_tasks'),
    path('auth/roles/', views.list_roles, name='list_roles'),
    path('production/metadata/', views.production_metadata, name='production_metadata'),
]
