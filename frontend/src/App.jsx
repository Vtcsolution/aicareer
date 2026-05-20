// frontend/src/App.jsx
import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './component/Navbar';
import Footer from './component/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Dashboard from './pages/Dashboard';
import QuestionForm from './pages/QuestionForm';
import Results from './pages/Results';
import Login from './pages/Login';
import Chat from './pages/Chat';
import ResumeBuilder from './pages/ResumeBuilder';

import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import SmartCVAnalyzer from './pages/SmartCVAnalyzer';

// Admin imports
import AdminLogin from './admin/pages/AdminLogin';
import AdminDashboard from './admin/pages/AdminDashboard';
import AdminLayout from './admin/components/AdminLayout';
import ProtectedAdminRoute from './admin/components/ProtectedRoute';
import CareersList from './admin/pages/CareersList';
import CareerForm from './admin/pages/CareerForm';
import UsersList from './admin/pages/UsersList';
import Settings from './admin/pages/Settings';
import ApiSettings from './admin/pages/ApiSettings';

function App() {
  const [userProfile, setUserProfile] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('user');
    
    console.log('App: Checking auth - token:', !!token, 'user:', !!user);
    
    if (token && user) {
      setIsAuthenticated(true);
      const savedProfile = localStorage.getItem('careerCopilotProfile');
      if (savedProfile) {
        setUserProfile(JSON.parse(savedProfile));
      }
    } else {
      setIsAuthenticated(false);
    }
    setLoading(false);
  };

  const handleProfileUpdate = (updatedProfile) => {
    setUserProfile(updatedProfile);
    localStorage.setItem('careerCopilotProfile', JSON.stringify(updatedProfile));
  };

  const handleLogout = () => {
    console.log('App: Logging out');
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('careerCopilotProfile');
    setIsAuthenticated(false);
    setUserProfile(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Helper component to conditionally show Footer
  const PageLayout = ({ children, showFooter = true }) => (
    <>
      <Navbar onLogout={handleLogout} isAuthenticated={isAuthenticated} />
      {children}
      {showFooter && <Footer />}
    </>
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Routes>
        {/* Public Routes with Navbar and Footer */}
        <Route path="/" element={<PageLayout><Home /></PageLayout>} />
        <Route path="/about" element={<PageLayout><About /></PageLayout>} />
        <Route path="/login" element={<PageLayout><Login /></PageLayout>} />
        <Route path="/register" element={<PageLayout><Register /></PageLayout>} />
        <Route path="/forgot-password" element={<PageLayout><ForgotPassword /></PageLayout>} />
        <Route path="/reset-password/:token" element={<PageLayout><ResetPassword /></PageLayout>} />
        
        {/* Protected User Routes with Footer */}
        <Route path="/questions" element={
          isAuthenticated ? <PageLayout><QuestionForm setUserProfile={setUserProfile} /></PageLayout>
          : <PageLayout><Login /></PageLayout>
        } />
        <Route path="/dashboard" element={
          isAuthenticated ? <PageLayout><Dashboard /></PageLayout>
          : <PageLayout><Login /></PageLayout>
        } />
        <Route path="/results" element={
          isAuthenticated ? <PageLayout><Results /></PageLayout>
          : <PageLayout><Login /></PageLayout>
        } />
        
        {/* ✅ Chat Route - NO Footer (showFooter={false}) */}
        <Route path="/chat" element={
          isAuthenticated ? <PageLayout showFooter={false}><Chat /></PageLayout>
          : <PageLayout showFooter={false}><Login /></PageLayout>
        } />
        
        {/* ✅ Resume Builder - NO Footer (full page tool) */}
        <Route path="/resume-builder" element={
          isAuthenticated ? <PageLayout showFooter={false}><ResumeBuilder /></PageLayout>
          : <PageLayout showFooter={false}><Login /></PageLayout>
        } />

        {/* ✅ CV Analyzer - NO Footer (full page tool) */}
        <Route path="/cv-analyzer" element={
          isAuthenticated ? <PageLayout showFooter={false}><SmartCVAnalyzer /></PageLayout>
          : <PageLayout showFooter={false}><Login /></PageLayout>
        } />
        
        {/* Admin Routes (no Navbar/Footer) */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={
          <ProtectedAdminRoute>
            <AdminLayout />
          </ProtectedAdminRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="careers" element={<CareersList />} />
          <Route path="careers/new" element={<CareerForm />} />
          <Route path="careers/edit/:id" element={<CareerForm />} />
          <Route path="api-settings" element={<ApiSettings />} />
          <Route path="users" element={<UsersList />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </div>
  );
}

export default App;