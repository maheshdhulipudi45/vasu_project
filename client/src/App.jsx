import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

// Components
import SplashScreen from './components/common/SplashScreen';
import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Profile from './pages/Profile';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import SubmitComplaint from './pages/student/SubmitComplaint';
import MyComplaints from './pages/student/MyComplaints';
import Announcements from './pages/student/Announcements';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminComplaints from './pages/admin/AdminComplaints';
import AdminAnnouncements from './pages/admin/AdminAnnouncements';

// Principal Pages
import PrincipalDashboard from './pages/principal/PrincipalDashboard';
import PrincipalComplaints from './pages/principal/PrincipalComplaints';
import PrincipalAdmins from './pages/principal/PrincipalAdmins';

function App() {
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />

          {/* Student Protected Routes */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <DashboardLayout>
                  <StudentDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/submit"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <DashboardLayout>
                  <SubmitComplaint />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/my-complaints"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <DashboardLayout>
                  <MyComplaints />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/announcements"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <DashboardLayout>
                  <Announcements />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/profile"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <DashboardLayout>
                  <Profile />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Admin Protected Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout>
                  <AdminDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/complaints"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout>
                  <AdminComplaints />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/announcements"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout>
                  <AdminAnnouncements />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/profile"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout>
                  <Profile />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Principal Protected Routes */}
          <Route
            path="/principal/dashboard"
            element={
              <ProtectedRoute allowedRoles={['principal']}>
                <DashboardLayout>
                  <PrincipalDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/principal/complaints"
            element={
              <ProtectedRoute allowedRoles={['principal']}>
                <DashboardLayout>
                  <PrincipalComplaints />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/principal/admins"
            element={
              <ProtectedRoute allowedRoles={['principal']}>
                <DashboardLayout>
                  <PrincipalAdmins />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/principal/announcements"
            element={
              <ProtectedRoute allowedRoles={['principal']}>
                <DashboardLayout>
                  <AdminAnnouncements /> {/* Reused CRUD component */}
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/principal/profile"
            element={
              <ProtectedRoute allowedRoles={['principal']}>
                <DashboardLayout>
                  <Profile />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Catch-all Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
