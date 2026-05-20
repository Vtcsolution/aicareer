// frontend/src/admin/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { adminAPI } from '../api/adminApi';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = adminAPI.isAuthenticated();
  
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  
  return children;
};

export default ProtectedRoute;