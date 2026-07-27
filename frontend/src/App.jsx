import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages Import
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProductionPlanning from './pages/ProductionPlanning';
import SustainabilityDashboard from './pages/SustainabilityDashboard';
import Reports from './pages/Reports';
import DatasetManagement from './pages/DatasetManagement';
import UserManagement from './pages/UserManagement';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Unauthorized from './pages/Unauthorized';
import TaskManagement from './pages/TaskManagement';

// Secure Private Route Guard Component
const PrivateRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-industry-bg text-industry-text flex items-center justify-center font-mono">
        <span>Restoring Auth Cryptography State...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles) {
    const effectiveRole = ['Admin', 'Factory Manager'].includes(user.role) ? user.role : 'Waste Officer';
    if (!allowedRoles.includes(effectiveRole)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Views */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Secure Workspace Views */}
          <Route 
            path="/dashboard" 
            element={
              <PrivateRoute allowedRoles={['Admin', 'Factory Manager', 'Waste Officer']}>
                <Dashboard />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/tasks" 
            element={
              <PrivateRoute allowedRoles={['Admin', 'Factory Manager', 'Waste Officer']}>
                <TaskManagement />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/production" 
            element={
              <PrivateRoute allowedRoles={['Admin', 'Factory Manager', 'Waste Officer']}>
                <ProductionPlanning />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/sustainability" 
            element={
              <PrivateRoute allowedRoles={['Admin', 'Factory Manager', 'Waste Officer']}>
                <SustainabilityDashboard />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/reports" 
            element={
              <PrivateRoute allowedRoles={['Admin', 'Factory Manager', 'Waste Officer']}>
                <Reports />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/dataset" 
            element={
              <PrivateRoute allowedRoles={['Admin']}>
                <DatasetManagement />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/users" 
            element={
              <PrivateRoute allowedRoles={['Admin']}>
                <UserManagement />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <PrivateRoute allowedRoles={['Admin', 'Factory Manager', 'Waste Officer']}>
                <Profile />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/settings" 
            element={
              <PrivateRoute allowedRoles={['Admin', 'Factory Manager', 'Waste Officer']}>
                <Settings />
              </PrivateRoute>
            } 
          />

          {/* Fallback Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
