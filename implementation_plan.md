# SteelWise-AI: Implementation Plan

Welcome to your mentoring and implementation plan for **SteelWise-AI: Integrated Sustainable System for Partial Grouping Optimization**. 

As your mentor, my goal is to guide you through building a **premium, industry-grade software product** suitable for standard deployment in leading steel manufacturing organizations (e.g., Tata Steel or JSW Steel). With your submission deadline on **July 10**, we have a tight 3-day timeline. This blueprint is designed to map out every single component of the system to ensure you are fully prepared for your viva.

---

## 1. Complete Software Architecture

We will implement a clean, decoupled **Client-Server Architecture** which separates frontend presentation from backend logic and machine learning computations.

```mermaid
graph TD
    subgraph Client Layer [Frontend - React.js + Tailwind]
        LP[Landing Page]
        DN[Dashboard & Analytics]
        PE[Production Entry Form]
        RP[Reports / Exports]
        DM[Dataset Management]
    end

    subgraph Service Layer [Backend - Django REST Framework]
        Auth[JWT Authentication & RBAC]
        ProdApi[Production & Waste APIs]
        ReportApi[Report Generation Engine]
        MLApi[ML Inference API]
        DataApi[Dataset / Retraining API]
    end

    subgraph Intelligence Layer [Machine Learning - Scikit-learn]
        LDA[LDA Classifier Model]
        Reg[Waste Quantity Predictor]
        Rec[Rule-Based Recommendation Engine]
    end

    subgraph Storage Layer [Database - MySQL]
        DB[(MySQL Database)]
    end

    %% Interactions
    LP & DN & PE & RP & DM <-->|HTTP/REST + JSON| Auth & ProdApi & ReportApi & MLApi & DataApi
    Auth & ProdApi & ReportApi & DataApi <-->|Django ORM| DB
    MLApi <-->|Joblib / Predict| LDA & Reg & Rec
```

### Architectural Component Details
1. **React Frontend (Presentation Layer)**:
   - Built with **Vite** (fast, modern bundler) and styled with **Tailwind CSS**.
   - Handles views, animations via **Framer Motion**, and visualizations with **Recharts**.
   - Communicates with the backend asynchronously using **Axios**.
2. **Django Backend (Application & API Layer)**:
   - Uses **Django REST Framework (DRF)** to expose secure RESTful API endpoints.
   - Manages business logic, database transactions, role-based security, and serves as the gateway to the ML modules.
3. **Machine Learning Pipeline (Intelligence Layer)**:
   - A standalone Python module inside Django.
   - Uses **Linear Discriminant Analysis (LDA)** to classify waste into management strategies.
   - Uses **Multi-Output Regressors** (or separate Regressors) to predict physical quantities of Steel Scrap, Slag, Dust, and Oil Waste based on input production variables.
   - Uses a **Rule-Based Recommendation Engine** to map predicted quantities and classifications to detailed financial, sustainability, and operational insights.
4. **MySQL Database (Storage Layer)**:
   - Relational database storing user data, material types, machine profiles, production entries, predicted waste values, classification results, and recommendations.

---

## 2. Complete Folder Structure

The entire workspace will be encapsulated within a single project directory structured to maintain absolute separation between frontend, backend, models, datasets, and documentation.

```
SteelWise-AI/
├── backend/                    # Django Backend Application
│   ├── manage.py               # Django CLI management script
│   ├── core/                   # Main project configurations
│   │   ├── __init__.py
│   │   ├── settings.py         # DB connection, middleware, app registration
│   │   ├── urls.py             # Global routing
│   │   └── wsgi.py
│   ├── api/                    # Core Django App (Models, Views, Serializers)
│   │   ├── __init__.py
│   │   ├── admin.py            # Django Admin Configurations
│   │   ├── apps.py
│   │   ├── models.py           # DB Schemas & ORM mapping
│   │   ├── serializers.py      # Data validation & JSON formatting
│   │   ├── views.py            # API request handling & logic
│   │   └── urls.py             # Route definitions for /api/*
│   ├── ml_module/              # ML Assets & Scripting
│   │   ├── __init__.py
│   │   ├── train.py            # Model training & serialization script
│   │   ├── predictor.py        # Inference pipeline (Predict & Classify)
│   │   └── recommender.py      # Rule-based strategy engine
│   └── requirements.txt        # Backend dependencies (Django, DRF, Scikit-learn, etc.)
├── frontend/                   # React Frontend Application
│   ├── package.json            # Node dependencies
│   ├── tailwind.config.js      # Custom theme setup (Colors, Fonts)
│   ├── postcss.config.js
│   ├── vite.config.js          # Vite config
│   ├── index.html              # Main HTML entry point
│   └── src/
│       ├── main.jsx            # React root mount
│       ├── App.jsx             # Main Router and layout
│       ├── index.css           # Tailwind & Global Styles
│       ├── assets/             # Logo, static illustrations, backgrounds
│       ├── components/         # Global reusable UI components
│       │   ├── Sidebar.jsx     # Glassmorphic Industry Navigation
│       │   ├── Navbar.jsx      # KPI Summary header with user roles
│       │   ├── StatCard.jsx    # Premium glowing metrics card
│       │   └── ChartCard.jsx   # Customizable Recharts wrappers
│       ├── pages/              # Screen components
│       │   ├── LandingPage.jsx
│       │   ├── Login.jsx
│       │   ├── Dashboard.jsx
│       │   ├── ProductionPlanning.jsx
│       │   ├── WastePrediction.jsx
│       │   ├── WasteClassification.jsx
│       │   ├── RecommendationEngine.jsx
│       │   ├── SustainabilityDashboard.jsx
│       │   ├── Reports.jsx
│       │   ├── DatasetManagement.jsx
│       │   ├── UserManagement.jsx
│       │   ├── Profile.jsx
│       │   └── Settings.jsx
│       ├── context/            # Global State Managers
│       │   └── AuthContext.jsx # User credentials & role-based route guard
│       └── utils/
│           └── api.js          # Pre-configured Axios instance with Interceptors
├── dataset/                    # Training files
│   └── steel_waste_data.csv    # Steel waste baseline CSV dataset
├── trained_model/              # Compiled models (git-ignored pkl files)
│   ├── lda_classifier.pkl      # Serialized LDA Model
│   ├── waste_regressor.pkl     # Serialized Regressor Model
│   └── feature_scaler.pkl      # Pre-processing Scaler
└── documentation/              # Database blueprints, API specifications, and User manuals
    ├── db_schema.sql
    └── api_endpoints.md
```

---

## 3. Complete Website Blueprint

| Page | Target Audience / Roles | Purpose | Key UI Components |
| :--- | :--- | :--- | :--- |
| **Landing Page** | Public / All Users | Informational showcase of the system’s goals, AI capabilities, Industry 4.0 context, and technical stack. | Hero background with glowing gradients, animated features section (Framer Motion), interactive system workflow infographic, contact form. |
| **Login** | All Registered Users | Secure authentication gateway. | Dark mode central card with glassmorphism, input fields with focus glow, error message alert bubbles, redirect system based on user roles. |
| **Dashboard** | All Roles | Overview of real-time steel waste efficiency, key performance indicators (KPIs), and AI-generated insights. | High-fidelity KPI Cards, interactive Production vs. Waste Line chart, Waste category distribution Pie chart, modern Sidebar/Navbar. |
| **Production Planning** | Admin, Factory Manager | Digital form to log new production batches before physical processing begins. | Multi-step form, dropdown selectors for material grade, operator, shift, machine used, dynamic input validation. |
| **Waste Prediction** | Admin, Factory Manager | Real-time predictive module showing expected waste volume across multiple metrics. | Glassmorphic meters, progress bars with dynamic colors (Green to Red), expected waste breakdown cards. |
| **Waste Classification** | All Roles | LDA-powered waste segregation classification and confidence readout. | Segregation category dashboard cards (Recycle, Reuse, Hazardous, Dispose) with dynamic glows, gauge charts representing classification confidence. |
| **Recommendation Engine** | All Roles | Cost-benefit and environmental strategy analyzer for waste mitigation and reuse. | Strategic recommendation cards showing expected revenue, energy saved, carbon saved, suggested recovery route, priority badges. |
| **Sustainability Dashboard**| All Roles | Long-term environmental impact analytics and carbon accounting tracking. | CO₂ reduction tracking, energy saving indicators, cumulative recycling ratios, historical gauge metrics. |
| **Reports** | All Roles | Data mining, filtering, and official document exporting tool. | Date range selectors, report type filters, dynamic data tables, high-speed CSV/PDF export buttons. |
| **Dataset Management** | Admin Only | Repository dashboard for managing baseline data and retraining the ML models. | File drag-and-drop zone, dataset summary statistics table, "Retrain Model" button with a spinning loader. |
| **User Management** | Admin Only | Administrative console to manage accounts, assign roles, and revoke access. | User directory table, "Add User" modals, role selection toggles. |
| **Profile** | All Roles | View logged-in user details, activity history, and settings. | Profile card, personal statistics, active session logs. |
| **Settings** | All Roles | Configure local system parameters, system themes, API status check. | System preference toggles, database and API status checker widgets. |

---

## 4. Complete User Flow

Below is the state transitions diagram mapping how a user interacts with the application.

```mermaid
stateDiagram-v2
    [*] --> LandingPage
    LandingPage --> Login : Click Login
    Login --> RoleRouter : Authenticating...
    
    state RoleRouter <<choice>>
    RoleRouter --> AdminDashboard : Role = Admin
    RoleRouter --> ManagerDashboard : Role = Factory Manager
    RoleRouter --> OfficerDashboard : Role = Waste Officer
    
    state ManagerDashboard {
        [*] --> ViewOverview
        ViewOverview --> ProductionPlanning : Log Production Batch
        ProductionPlanning --> PredictWaste : Submit Form
        PredictWaste --> ClassifyWaste : Run LDA Engine
        ClassifyWaste --> ViewRecommendations : Get Best Strategy
        ViewRecommendations --> SaveBatch : Commit to Database
        SaveBatch --> ViewOverview
    }
    
    state AdminDashboard {
        [*] --> ViewAdminOverview
        ViewAdminOverview --> DatasetManagement : Manage Datasets
        DatasetManagement --> RetrainModel : Retrain Models
        ViewAdminOverview --> UserManagement : Manage Employees
    }
    
    state OfficerDashboard {
        [*] --> ViewOfficerOverview
        ViewOfficerOverview --> SustainabilityDashboard : Analyze Metrics
        ViewOfficerOverview --> ReportsPage : Generate & Export Reports
    }

    ManagerDashboard --> Logout
    AdminDashboard --> Logout
    OfficerDashboard --> Logout
    Logout --> LandingPage
```

---

## 5. Complete Database Flow

The database structure maintains clean references between user logging actions, physical production details, predictive analytics outcomes, and systemic recommendations.

```mermaid
erDiagram
    USERS {
        int id PK
        string username
        string email
        string password
        string role "Admin | Factory Manager | Waste Officer"
        datetime created_at
    }
    
    PRODUCTION_BATCHES {
        int id PK
        int operator_id FK "References USERS.id"
        string material_type "Alloy | Carbon | Stainless"
        string material_grade "Grade A | Grade B | Grade C"
        string supplier
        string product_name
        string production_process "Melting | Rolling | Casting"
        string machine_used
        double quantity_tonnes
        date production_date
        string shift "Morning | Evening | Night"
        string factory_location
        datetime created_at
    }
    
    WASTE_PREDICTIONS {
        int id PK
        int batch_id FK "References PRODUCTION_BATCHES.id"
        double steel_scrap_tonnes
        double slag_tonnes
        double dust_tonnes
        double oil_waste_liters
        datetime predicted_at
    }

    WASTE_CLASSIFICATIONS {
        int id PK
        int prediction_id FK "References WASTE_PREDICTIONS.id"
        string class_label "Recycle | Reuse | Hazardous | Dispose"
        double confidence_score
        datetime classified_at
    }

    STRATEGY_RECOMMENDATIONS {
        int id PK
        int classification_id FK "References WASTE_CLASSIFICATIONS.id"
        string suggested_action
        double expected_revenue_inr
        double cost_savings_inr
        double carbon_saved_kg
        string priority_level "High | Medium | Low"
        double recovery_rate_pct
        datetime generated_at
    }

    PRODUCTION_BATCHES ||--|| WASTE_PREDICTIONS : "generates"
    WASTE_PREDICTIONS ||--|| WASTE_CLASSIFICATIONS : "classifies into"
    WASTE_CLASSIFICATIONS ||--|| STRATEGY_RECOMMENDATIONS : "recommends strategy for"
    USERS ||--o{ PRODUCTION_BATCHES : "logs"
```

---

## 6. Complete Machine Learning Flow

The intelligence of the application rests on a two-step machine learning inference process triggered immediately upon production entry:

```mermaid
graph LR
    PE[Production Inputs] --> PREP[Data Preprocessing & Scaling]
    PREP --> REG[Multi-Output Regressor]
    PREP --> LDA[LDA Classifier]
    REG -->|Predicted Waste Weights| REC[Recommendation Engine]
    LDA -->|Class Category + Confidence| REC
    REC --> OUT[Intelligent Strategy Dashboard]
```

### 1. Data Collection & Preprocessing
- **Inputs**: `material_type`, `material_grade`, `quantity_tonnes`, `machine_used`, `production_process`.
- **Numerical Scaling**: We scale quantity using `MinMaxScaler` or `StandardScaler`.
- **Categorical Encoding**: Categorical fields are converted into numerical forms using `OneHotEncoder` (to avoid bias associated with arbitrary number assignments).

### 2. Step A: Waste Quantity Prediction (Regression)
- Before we can classify the waste, we need to know **how much** waste will be produced.
- A regression model predicts physical values for:
  - **Steel Scrap** (Tonnes)
  - **Slag** (Tonnes)
  - **Dust** (Tonnes)
  - **Oil Waste** (Liters)

### 3. Step B: Waste Classification via LDA (Linear Discriminant Analysis)
- LDA is a supervised machine learning technique used to project features into a lower-dimensional space while maximizing class separation.
- **Why LDA?** It is highly robust for multiclass classification when class covariances are equal. In an academic/viva defense, explaining LDA demonstrates a strong mathematical understanding of dimensional reduction and class decision boundaries.
- **Classes**:
  1. `Recycle` (e.g., clean scrap steel that can go back directly to electric arc furnaces).
  2. `Reuse` (e.g., slag which can be processed and sold to cement manufacturers).
  3. `Hazardous` (e.g., contaminated lubricants/oils requiring specialized chemical processing).
  4. `Dispose` (e.g., combustion dusts that must go to certified industrial landfills).
- **Confidence readout**: Compares posterior probability distributions of classes to output a confidence percentage.

### 4. Step C: Recommendations Generation (Rule-Based Module)
Maps predictions & classification output using empirical factors:
- **Revenue Calculation**: `expected_revenue_inr = (scrap_weight * scrap_market_rate) + (slag_weight * slag_cement_rate)`.
- **Carbon Accounting**: `carbon_saved_kg = (recycled_steel_weight * CO2_saving_constant)`.
- **Priority Rules**: If hazardous waste contains high oil content, priority elevates to `High` with disposal safety checklists.

---

## 7. Software Installation Guide

### Step 1: Python Development Environment
- **Why it is required**: The entire backend is built on Django, and the machine learning model uses standard Python scientific libraries.
- **Installation**:
  1. Download Python 3.10+ from the official [python.org](https://www.python.org/downloads/) site.
  2. Run the installer. **CRITICAL**: Check the checkbox labeled **"Add Python to PATH"** before clicking Install.
- **Verification**: Open PowerShell and run:
  ```powershell
  python --version
  pip --version
  ```
- **Connection**: Used by PyCharm to execute servers and run scripts.

### Step 2: PyCharm (IDE)
- **Why it is required**: PyCharm is an industry-standard Python IDE. It manages virtual environments, SQL queries, frontend files, and debugging in a unified space.
- **Installation**:
  1. Download [PyCharm Community Edition](https://www.jetbrains.com/pycharm/download/) (or Professional if you have a student license).
  2. Install with default settings.
- **Verification**: Launch PyCharm; it should display the welcome dashboard.

### Step 3: Node.js & npm
- **Why it is required**: Node.js serves as the runtime environment for compiling, building, and serving the React frontend. `npm` is the package manager used to install React libraries.
- **Installation**:
  1. Download the LTS version of Node.js from [nodejs.org](https://nodejs.org/).
  2. Complete the installation wizard.
- **Verification**: Open PowerShell and run:
  ```powershell
  node -v
  npm -v
  ```
- **Connection**: Compiles React JS files and hot-reloads the frontend server on port `5173`.

### Step 4: MySQL Server
- **Why it is required**: Relational database storage holding persistent logs of transactions, users, predictions, and recommendations.
- **Installation**:
  1. Download the **MySQL Installer for Windows** from [dev.mysql.com](https://dev.mysql.com/downloads/installer/).
  2. Select Developer Default configuration.
  3. Define a root password (e.g., `rootpassword123`). Keep this password safe!
  4. Ensure "Start MySQL Server at System Startup" is enabled.
- **Verification**: Verify the service status in PowerShell:
  ```powershell
  Get-Service -Name "mysql*"
  ```

### Step 5: MySQL Workbench
- **Why it is required**: A visual GUI tool used to design database schemas, query tables, inspect data records, and manage relationships without writing manual SQL commands for everyday tasks.
- **Installation**: Included in the MySQL Installer package or downloadable standalone.
- **Verification**: Open MySQL Workbench, create a connection to `localhost:3306` with the username `root`, and input your password.

### Step 6: Git
- **Why it is required**: Tracks incremental version changes and enables code rollbacks.
- **Installation**: Download and install from [git-scm.com](https://git-scm.com/).
- **Verification**: Run `git --version` in the terminal.

### Step 7: Postman
- **Why it is required**: Allows you to test backend Django REST API endpoints (e.g., testing authentication flow or sending manual production batch figures to verify prediction outputs) without relying on the React frontend.
- **Installation**: Download the desktop app from [postman.com](https://www.postman.com/).
- **Verification**: Run the application and view the main workspace canvas.

---

## 8. Folder Creation & Init Guide

This section outlines how to create and initialize the projects using **PyCharm**.

### Step A: Initialize the Workspace Folder
1. Create a folder named `SteelWise-AI` on your desktop or project directory:
   `c:\Users\vishwa fosefive\OneDrive\Desktop\Steel waste managment project`
2. Open PyCharm, select **Open**, and navigate to this folder.
3. Open PyCharm's built-in Terminal (**View -> Tool Windows -> Terminal**).

### Step B: Initialize Backend (Django)
1. In the terminal, create a virtual environment to isolate backend dependencies:
   ```powershell
   python -m venv venv
   ```
2. Activate the virtual environment:
   ```powershell
   .\venv\Scripts\Activate.ps1
   ```
3. Install base backend packages:
   ```powershell
   pip install django djangorestframework django-cors-headers mysqlclient scikit-learn pandas numpy joblib
   ```
4. Create the Django project named `core` inside the `backend` folder:
   ```powershell
   django-admin startproject core backend
   ```
5. Move into the backend folder and create the main API application:
   ```powershell
   cd backend
   python manage.py startapp api
   ```
6. Check if Django runs locally:
   ```powershell
   python manage.py runserver
   ```
   Open `http://127.0.0.1:8000/` in a web browser to confirm Django displays its default success page. Close the server with `Ctrl + C`.

### Step C: Initialize Frontend (React + Vite)
1. Open a new terminal tab in PyCharm (keep the virtual environment tab open).
2. Create the React + Vite frontend scaffolding:
   ```powershell
   npx -y create-vite@latest frontend -- --template react
   ```
3. Enter the frontend directory and install UI dependencies:
   ```powershell
   cd frontend
   npm install
   npm install react-router-dom axios framer-motion react-icons recharts
   ```
4. Install Tailwind CSS and its configuration packages:
   ```powershell
   npm install -D tailwindcss postcss autoprefixer
   npx tailwindcss init -p
   ```
5. Run the frontend development server:
   ```powershell
   npm run dev
   ```
   Open `http://localhost:5173/` in a web browser to confirm React mounts correctly. Close the server with `Ctrl + C`.

---

## 9. UI Design System

### 1. Theme and Aesthetics
- **Industry 4.0 Focus**: Clean, high-tech interface featuring glassmorphic controls, dark backgrounds, and bright structural accents.
- **Glassmorphism**: Cards and widgets feature a translucent dark background with thin border contours and subtle backdrop filters:
  ```css
  background: rgba(30, 41, 59, 0.7);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  ```

### 2. Color Palette
- **Background**: Dark Navy (`#0b0f19`) - provides a modern contrast for charts and dashboards.
- **Card Background**: Steel Gray/Navy (`#151c2c`).
- **Primary Accent**: Steel Blue / Electric Cobalt (`#3b82f6` or `#60a5fa`) - represents automation and technology.
- **Success State**: Emerald Green (`#10b981`) - denotes efficient recycling, savings, and sustainability.
- **Warning State**: Bright Orange (`#f59e0b`) - denotes reuse capacity or minor discrepancies.
- **Danger State**: Crimson Red (`#ef4444`) - denotes hazardous waste or system failures.
- **Text Primary**: Crisp White (`#ffffff`) and Slate Gray (`#94a3b8`) for secondary indicators.

### 3. Typography Guide
- **Primary Font**: `Inter` (sans-serif) or `Outfit` (sans-serif) imported via Google Fonts. Used for body, logs, tables, inputs.
- **Accent Font**: `JetBrains Mono` or `Consolas` for numeric parameters, predicted tonnes values, metrics, and KPI readouts.

---

## 10. API Planning

All communication between frontend and backend is handled via standard REST APIs returning JSON responses.

### Endpoint Matrix
- **Authentication**:
  - `POST /api/auth/login/` - Authenticate user, return JWT tokens (Access and Refresh) along with role metadata.
  - `POST /api/auth/logout/` - Invalidate tokens.
- **Production Management**:
  - `GET /api/production/` - Retrieve all historical production entries (with optional filtering).
  - `POST /api/production/` - Log a new production entry (triggers prediction and classification).
- **Waste & Recommendations**:
  - `GET /api/production/<id>/prediction/` - Get specific predictions, classification, and recommendations for a batch.
- **Sustainability Analytics**:
  - `GET /api/analytics/sustainability/` - Aggregate metrics (CO₂ reduction, energy saved, recycling rates) for graphs.
- **Dataset & ML Management**:
  - `GET /api/dataset/` - Retrieve list of uploaded datasets.
  - `POST /api/dataset/upload/` - Upload a new dataset CSV.
  - `POST /api/dataset/retrain/` - Run training pipeline to update the LDA and regression models.

---

## 11. Security Plan

1. **Authentication**: Handled via JWT (JSON Web Tokens). Access tokens have a short lifespan (e.g., 30 minutes), and refresh tokens allow renewing sessions securely.
2. **Authorization**: Custom Django permission classes restrict API paths by role:
   - Admin: Access all routes, user creation, dataset management, and retraining.
   - Factory Manager: Write/modify production batches, read analytics, export reports.
   - Waste Officer: View classifications, edit environmental flags, export sustainability reports.
3. **Database Security**: Using Django's ORM automatically prevents SQL injection attacks through parameterization. User passwords are encrypted on write using Django’s default PBKDF2 hashing with a SHA256 signature.
4. **CORS Configuration**: Django's backend is configured with `django-cors-headers` to accept requests only from designated safe origins (like the frontend on `http://localhost:5173`).

---

## 12. Verification & Testing Plan

### Automated Endpoint Verification
We will use **Postman** to hit backend APIs to verify JSON structures. For example:
- Send a `POST` request to `http://localhost:8000/api/production/` with a body containing quantity and material grade, verifying that the response returns the correct regression variables, LDA classification category, and strategy recommendations.

### Manual UI Testing
- Navigate through login screens with invalid passwords, verifying that authentication states fail gracefully.
- Enter standard figures on the production entry page, verify that the prediction loader triggers, and ensure the resulting dashboard matches calculation expectations.
- Test export features by generating a report and verifying the layout of the resulting PDF/Excel document.

---

## 13. Development Timeline (Target: July 10 Submission)

```mermaid
gantt
    title SteelWise-AI Implementation Schedule
    dateFormat  YYYY-MM-DD
    section Setup & Init
    Day 1 Setup, DB schema, User Models       :active, 2026-07-07, 1d
    section Backend & ML
    Day 2 ML Modules, Predictions, APIs       : 2026-07-08, 1d
    section Frontend Development
    Day 3 Pages, Recharts, Framer Motion      : 2026-07-09, 1d
    section Integration & Reports
    Day 4 Reports Export, API Link, Validation : 2026-07-10, 1d
```

### High-Level Milestones
- **Day 1 (July 7)**: Setup project folders, database configuration in MySQL, establish Django backend framework and user login database logic.
- **Day 2 (July 8)**: ML algorithms preparation (load training datasets, train regression and LDA classification models), and implement Django views that output predictions and strategy recommendations.
- **Day 3 (July 9)**: Design the React components (Sidebar, KPI cards, charts) and complete core screens (Landing, Login, Dashboard, Production entry, predictions, and sustainability views).
- **Day 4 (July 10)**: Connect the frontend forms to Django APIs, implement PDF/Excel report generators, run end-to-end testing, and prepare project notes for final project submission.

---

## 14. Open Questions & Crucial Decisions

To align our build process, please confirm the following:

> [!IMPORTANT]
> 1. **Default Database Credentials**: Is it correct to use `root` with password `rootpassword123` as the default database connection parameter in `settings.py`, or do you have a specific database setup already configured on your machine?
> 2. **ML Model Pre-training**: Since we do not have an active production steel waste history CSV file yet, is it acceptable to generate a realistic synthetic steel waste training dataset (`steel_waste_data.csv`) of 1,000 rows to train the model first?
