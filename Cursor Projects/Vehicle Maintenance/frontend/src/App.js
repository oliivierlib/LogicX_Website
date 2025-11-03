import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import AuthCallback from './pages/AuthCallback';
import Dashboard from './pages/Dashboard';
import VehicleList from './pages/VehicleList';
import VehicleForm from './pages/VehicleForm';
import VehicleDetail from './pages/VehicleDetail';
import MaintenanceList from './pages/MaintenanceList';
import MaintenanceForm from './pages/MaintenanceForm';
import UserList from './pages/UserList';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/vehicles"
            element={
              <PrivateRoute>
                <VehicleList />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/vehicles/new"
            element={
              <PrivateRoute>
                <VehicleForm />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/vehicles/:id"
            element={
              <PrivateRoute>
                <VehicleDetail />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/vehicles/:id/edit"
            element={
              <PrivateRoute>
                <VehicleForm />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/maintenance"
            element={
              <PrivateRoute>
                <MaintenanceList />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/maintenance/new"
            element={
              <PrivateRoute>
                <MaintenanceForm />
              </PrivateRoute>
            }
          />
          
          <Route
            path="/users"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <UserList />
              </PrivateRoute>
            }
          />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

