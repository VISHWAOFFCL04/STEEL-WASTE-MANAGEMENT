def get_recommendation(class_label, steel_scrap, slag, dust, oil_waste):
    """
    Generate strategic recommendations, costs, revenue, and carbon offsets 
    based on predicted waste outputs and class categorization.
    """
    
    # Financial and environmental constants
    SCRAP_VALUE_PER_TONNE = 38000  # Market rate for recyclable scrap in INR
    SLAG_VALUE_PER_TONNE = 800     # Slag sold to cement industries in INR
    RECYCLING_COST_SAVINGS_PER_TONNE = 42000 # Cost saved by not buying raw virgin iron
    
    CO2_SAVINGS_PER_TONNE_SCRAP = 1500  # kg CO2 saved per tonne recycled steel
    CO2_SAVINGS_PER_TONNE_SLAG = 200    # kg CO2 saved by displacing cement clinker
    
    expected_revenue = 0.0
    cost_savings = 0.0
    carbon_saved = 0.0
    suggested_action = ""
    priority = "Medium"
    recovery_rate = 0.0
    
    if class_label == 'Recycle':
        suggested_action = "Direct scrap sorting and redirection to electric arc furnace for immediate re-melting."
        expected_revenue = steel_scrap * SCRAP_VALUE_PER_TONNE
        cost_savings = steel_scrap * RECYCLING_COST_SAVINGS_PER_TONNE
        carbon_saved = steel_scrap * CO2_SAVINGS_PER_TONNE_SCRAP
        priority = "High"
        recovery_rate = 95.0
        
    elif class_label == 'Reuse':
        suggested_action = "Crush and magnetic segregate slag waste. Package and sell to approved road-construction or cement blending manufacturers."
        expected_revenue = slag * SLAG_VALUE_PER_TONNE
        cost_savings = slag * 500  # Disposal transport cost savings
        carbon_saved = slag * CO2_SAVINGS_PER_TONNE_SLAG
        priority = "Medium"
        recovery_rate = 88.0
        
    elif class_label == 'Hazardous':
        suggested_action = "Secure containment of oily wastewater. Transfer to certified hazardous chemical reclamation facility. Check machine seals for leaks."
        expected_revenue = 0.0
        cost_savings = 0.0  # No cost savings, high compliance cost avoided
        carbon_saved = 0.0  # Neutralized
        priority = "High"
        recovery_rate = 45.0
        
    else: # Dispose
        suggested_action = "Pre-compact non-recyclable baghouse dust. Place in specialized dry dust bags and transport to licensed industrial landfill."
        expected_revenue = 0.0
        cost_savings = 0.0
        carbon_saved = - (dust * 50)  # Negligible negative carbon score for shipping
        priority = "Low"
        recovery_rate = 10.0
        
    # Round calculations
    return {
        'suggested_action': suggested_action,
        'expected_revenue_inr': round(expected_revenue, 2),
        'cost_savings_inr': round(cost_savings, 2),
        'carbon_saved_kg': round(carbon_saved, 2),
        'priority_level': priority,
        'recovery_rate_pct': round(recovery_rate, 1)
    }
