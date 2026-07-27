from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, ProductionBatch, WastePrediction, WasteClassification, StrategyRecommendation

class CustomUserAdmin(UserAdmin):
    model = User
    list_display = ['username', 'email', 'role', 'is_staff', 'is_active']
    fieldsets = UserAdmin.fieldsets + (
        (None, {'fields': ('role',)}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        (None, {'fields': ('role',)}),
    )

admin.site.register(User, CustomUserAdmin)
admin.site.register(ProductionBatch)
admin.site.register(WastePrediction)
admin.site.register(WasteClassification)
admin.site.register(StrategyRecommendation)
