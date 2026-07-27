import os
import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LinearRegression
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis

def generate_synthetic_data(file_path):
    print("Generating synthetic steel waste dataset...")
    np.random.seed(42)
    n_samples = 1000
    
    # Categorical options
    material_types = ['Alloy Steel', 'Carbon Steel', 'Stainless Steel']
    material_grades = ['Grade A', 'Grade B', 'Grade C']
    processes = ['Electric Arc Melting', 'Hot Rolling', 'Continuous Casting', 'Forging']
    machines = {
        'Electric Arc Melting': ['Furnace-A', 'Furnace-B'],
        'Hot Rolling': ['Rolling-Mill-1', 'Rolling-Mill-2'],
        'Continuous Casting': ['Con-Caster-1', 'Con-Caster-2'],
        'Forging': ['Forging-Press-A', 'Forging-Press-B']
    }
    
    data = []
    for _ in range(n_samples):
        m_type = np.random.choice(material_types)
        m_grade = np.random.choice(material_grades)
        process = np.random.choice(processes)
        machine = np.random.choice(machines[process])
        quantity = np.random.uniform(10.0, 500.0) # 10 to 500 tonnes
        
        # Calculate base waste yields based on physical logic
        # Electric Arc Melting yields high Slag and Dust
        if process == 'Electric Arc Melting':
            slag = quantity * np.random.uniform(0.08, 0.15)
            dust = quantity * np.random.uniform(0.01, 0.03)
            scrap = quantity * np.random.uniform(0.02, 0.05)
            oil = np.random.uniform(5.0, 15.0) # liters
        # Hot Rolling yields higher Scrap and Oil waste (lubrication)
        elif process == 'Hot Rolling':
            slag = quantity * np.random.uniform(0.005, 0.01)
            dust = quantity * np.random.uniform(0.002, 0.005)
            scrap = quantity * np.random.uniform(0.04, 0.08)
            oil = quantity * np.random.uniform(0.5, 1.5) # scales with quantity
        # Continuous Casting yields standard scrap
        elif process == 'Continuous Casting':
            slag = quantity * np.random.uniform(0.01, 0.03)
            dust = quantity * np.random.uniform(0.005, 0.01)
            scrap = quantity * np.random.uniform(0.03, 0.06)
            oil = np.random.uniform(2.0, 8.0)
        # Forging yields scrap and high oil waste
        else:
            slag = 0.0
            dust = quantity * np.random.uniform(0.001, 0.003)
            scrap = quantity * np.random.uniform(0.05, 0.10)
            oil = quantity * np.random.uniform(0.8, 2.0)
            
        # Determine classification label based on dominant waste
        total_waste = scrap + slag + dust
        if oil > (quantity * 1.0) or (oil > 150):
            # Contaminated with oil
            waste_class = 'Hazardous'
        elif scrap / max(total_waste, 1.0) > 0.6:
            # High scrap proportion
            waste_class = 'Recycle'
        elif slag / max(total_waste, 1.0) > 0.6:
            # High slag proportion (cement industry reuse)
            waste_class = 'Reuse'
        else:
            # Mixed or high dust
            waste_class = 'Dispose'
            
        data.append([
            m_type, m_grade, process, machine, quantity,
            round(scrap, 3), round(slag, 3), round(dust, 3), round(oil, 1),
            waste_class
        ])
        
    df = pd.DataFrame(data, columns=[
        'material_type', 'material_grade', 'production_process', 'machine_used', 'quantity_tonnes',
        'steel_scrap', 'slag', 'dust', 'oil_waste', 'waste_class'
    ])
    
    os.makedirs(os.path.dirname(file_path), exist_ok=True)
    df.to_csv(file_path, index=False)
    print(f"Dataset successfully created and saved to {file_path}")
    return df

def train_models():
    dataset_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../dataset'))
    model_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../trained_model'))
    os.makedirs(dataset_dir, exist_ok=True)
    os.makedirs(model_dir, exist_ok=True)
    
    csv_path = os.path.join(dataset_dir, 'steel_waste_data.csv')
    
    if not os.path.exists(csv_path):
        df = generate_synthetic_data(csv_path)
    else:
        df = pd.read_csv(csv_path)
        
    # Feature & Label Separation
    feature_cols = ['material_type', 'material_grade', 'production_process', 'machine_used', 'quantity_tonnes']
    X = df[feature_cols]
    
    y_reg = df[['steel_scrap', 'slag', 'dust', 'oil_waste']]
    y_clf = df['waste_class']
    
    # Preprocessing pipelines
    categorical_features = ['material_type', 'material_grade', 'production_process', 'machine_used']
    numeric_features = ['quantity_tonnes']
    
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', StandardScaler(), numeric_features),
            ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), categorical_features)
        ])
    
    # Fit preprocessor
    print("Fitting preprocessor...")
    X_preprocessed = preprocessor.fit_transform(X)
    
    # Save the preprocessor
    joblib.dump(preprocessor, os.path.join(model_dir, 'feature_scaler.pkl'))
    
    # 1. Train Regression Model (Waste Quantity Prediction)
    print("Training waste quantity regression model...")
    reg_model = LinearRegression()
    reg_model.fit(X_preprocessed, y_reg)
    joblib.dump(reg_model, os.path.join(model_dir, 'waste_regressor.pkl'))
    
    # 2. Train Classification Model (LDA - Linear Discriminant Analysis)
    print("Training waste classification LDA model...")
    lda_model = LinearDiscriminantAnalysis()
    lda_model.fit(X_preprocessed, y_clf)
    joblib.dump(lda_model, os.path.join(model_dir, 'lda_classifier.pkl'))
    
    print("All models successfully trained and serialized to trained_model/")

if __name__ == '__main__':
    train_models()
