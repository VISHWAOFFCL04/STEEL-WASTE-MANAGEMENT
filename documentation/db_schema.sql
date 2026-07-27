-- SQL Script to set up the MySQL Database schema for SteelWise-AI
-- Safe default: Run this as root in MySQL Workbench or terminal

CREATE DATABASE IF NOT EXISTS steelwise_db;
USE steelwise_db;

-- 1. Users Table (Role-based access control)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(150) NOT NULL UNIQUE,
    email VARCHAR(254) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL, -- Django hashed password format
    role VARCHAR(50) NOT NULL CHECK (role IN ('Admin', 'Factory Manager', 'Waste Officer')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Production Batches Table (Inputs for prediction and classification)
CREATE TABLE IF NOT EXISTS production_batches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    operator_id INT NULL,
    material_type VARCHAR(100) NOT NULL,
    material_grade VARCHAR(100) NOT NULL,
    supplier VARCHAR(255) NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    production_process VARCHAR(100) NOT NULL,
    machine_used VARCHAR(100) NOT NULL,
    quantity_tonnes DOUBLE NOT NULL,
    production_date DATE NOT NULL,
    shift VARCHAR(50) NOT NULL,
    factory_location VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (operator_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Waste Predictions Table (Stores regression output weights)
CREATE TABLE IF NOT EXISTS waste_predictions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    batch_id INT NOT NULL UNIQUE,
    steel_scrap_tonnes DOUBLE NOT NULL,
    slag_tonnes DOUBLE NOT NULL,
    dust_tonnes DOUBLE NOT NULL,
    oil_waste_liters DOUBLE NOT NULL,
    predicted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (batch_id) REFERENCES production_batches(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Waste Classifications Table (Stores LDA classifier output status)
CREATE TABLE IF NOT EXISTS waste_classifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    prediction_id INT NOT NULL UNIQUE,
    class_label VARCHAR(50) NOT NULL CHECK (class_label IN ('Recycle', 'Reuse', 'Hazardous', 'Dispose')),
    confidence_score DOUBLE NOT NULL,
    classified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (prediction_id) REFERENCES waste_predictions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Strategy Recommendations Table (Actionable insights based on classification and volume)
CREATE TABLE IF NOT EXISTS strategy_recommendations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    classification_id INT NOT NULL UNIQUE,
    suggested_action VARCHAR(255) NOT NULL,
    expected_revenue_inr DOUBLE NOT NULL,
    cost_savings_inr DOUBLE NOT NULL,
    carbon_saved_kg DOUBLE NOT NULL,
    priority_level VARCHAR(50) NOT NULL CHECK (priority_level IN ('High', 'Medium', 'Low')),
    recovery_rate_pct DOUBLE NOT NULL,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (classification_id) REFERENCES waste_classifications(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add indexes to improve retrieval speeds on reporting columns
CREATE INDEX idx_production_date ON production_batches(production_date);
CREATE INDEX idx_batch_material ON production_batches(material_type, material_grade);
CREATE INDEX idx_classification_label ON waste_classifications(class_label);
