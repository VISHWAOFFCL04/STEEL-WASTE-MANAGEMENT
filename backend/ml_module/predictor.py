import os
import joblib
import pandas as pd
import numpy as np
from .recommender import get_recommendation

# Global cached variables
_scaler = None
_regressor = None
_classifier = None

def load_models():
    global _scaler, _regressor, _classifier
    if _scaler is None or _regressor is None or _classifier is None:
        model_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../trained_model'))
        
        scaler_path = os.path.join(model_dir, 'feature_scaler.pkl')
        reg_path = os.path.join(model_dir, 'waste_regressor.pkl')
        clf_path = os.path.join(model_dir, 'lda_classifier.pkl')
        
        # Verify models are trained
        if not (os.path.exists(scaler_path) and os.path.exists(reg_path) and os.path.exists(clf_path)):
            # If not trained, run the training pipeline automatically
            from .train import train_models
            train_models()
            
        _scaler = joblib.load(scaler_path)
        _regressor = joblib.load(reg_path)
        _classifier = joblib.load(clf_path)

def predict_batch_waste(material_type, material_grade, production_process, machine_used, quantity_tonnes):
    """
    Perform pre-processing, execute ML models, and output full prediction, classification, and strategy recommendations.
    """
    load_models()
    
    # Create input DataFrame
    input_data = pd.DataFrame([{
        'material_type': material_type,
        'material_grade': material_grade,
        'production_process': production_process,
        'machine_used': machine_used,
        'quantity_tonnes': float(quantity_tonnes)
    }])
    
    # Preprocess inputs
    processed_input = _scaler.transform(input_data)
    
    # 1. Regress Waste Volumes
    raw_pred_volumes = _regressor.predict(processed_input)[0]
    
    # Clean negative quantities (regression can sometimes output tiny negatives near bounds)
    steel_scrap = float(max(0.0, raw_pred_volumes[0]))
    slag = float(max(0.0, raw_pred_volumes[1]))
    dust = float(max(0.0, raw_pred_volumes[2]))
    oil_waste = float(max(0.0, raw_pred_volumes[3]))
    
    # 2. Classify Category with LDA
    class_pred = _classifier.predict(processed_input)[0]
    probabilities = _classifier.predict_proba(processed_input)[0]
    class_index = list(_classifier.classes_).index(class_pred)
    confidence = float(probabilities[class_index])
    
    # 3. Recommendations
    rec_metrics = get_recommendation(class_pred, steel_scrap, slag, dust, oil_waste)
    
    return {
        'prediction': {
            'steel_scrap_tonnes': round(steel_scrap, 3),
            'slag_tonnes': round(slag, 3),
            'dust_tonnes': round(dust, 3),
            'oil_waste_liters': round(oil_waste, 1)
        },
        'classification': {
            'class_label': class_pred,
            'confidence_score': round(confidence, 4)
        },
        'recommendation': rec_metrics
    }
