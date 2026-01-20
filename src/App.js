// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, useAuth } from './hooks/useAuth';
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import { FullPageLoader } from './components/common/LoadingSpinner';

// Pages
import HomePage from './components/pages/HomePage';
import ServicesPage from './components/pages/ServicesPage';
import PackagesPage from './components/pages/PackagesPage';
import AdminPage from './components/pages/AdminPage';
import LoginPage from './components/pages/LoginPage';
import SignupPage from './components/pages/SignupPage';
import ProfilePage from './components/pages/ProfilePage';
import MyBookingsPage from './components/pages/MyBookingsPage';
// Protected Route Component
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, userData, loading } = useAuth();
  
  if (loading) {
    return <FullPageLoader />;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (adminOnly && userData?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

// Public Route (redirect if already logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <FullPageLoader />;
  }
  
  if (user) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

// Main App Layout
const AppLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
};

// App Routes
const AppRoutes = () => {
  const { loading } = useAuth();
  
  if (loading) {
    return <FullPageLoader text="Initializing..." />;
  }
  
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={
        <AppLayout>
          <HomePage />
        </AppLayout>
      } />
      
      <Route path="/services" element={
        <AppLayout>
          <ServicesPage />
        </AppLayout>
      } />
      
      <Route path="/packages" element={
        <AppLayout>
          <PackagesPage />
        </AppLayout>
      } />
      
      {/* Auth Routes */}
      <Route path="/login" element={
        <PublicRoute>
          <LoginPage />
        </PublicRoute>
      } />
      
      <Route path="/signup" element={
        <PublicRoute>
          <SignupPage />
        </PublicRoute>
      } />
      
      {/* Protected Routes */}
      <Route path="/profile" element={
        <ProtectedRoute>
          <AppLayout>
            <ProfilePage />
          </AppLayout>
        </ProtectedRoute>
      } />
      
      <Route path="/my-bookings" element={
        <ProtectedRoute>
          <AppLayout>
            <MyBookingsPage />
          </AppLayout>
        </ProtectedRoute>
      } />
      
      {/* Admin Routes */}
      <Route path="/admin/*" element={
        <ProtectedRoute adminOnly={true}>
          <AdminPage />
        </ProtectedRoute>
      } />
      
      {/* Catch all route */}
      <Route path="*" element={
        <AppLayout>
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
              <p className="text-gray-600 mb-8">Page not found</p>
              <button 
                onClick={() => window.history.back()}
                className="bg-bright-blue text-white px-6 py-2 rounded-lg hover:bg-blue-700"
              >
                Go Back
              </button>
            </div>
          </div>
        </AppLayout>
      } />
    </Routes>
  );
};

// Main App Component
function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
          <AppRoutes />
          
          {/* Toast Notifications */}
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;