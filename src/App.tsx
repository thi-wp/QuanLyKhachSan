import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Rooms from './pages/Rooms';
import Bookings from './pages/Bookings';
import Customers from './pages/Customers';
import Staff from './pages/Staff';
import Services from './pages/Services';
import Invoices from './pages/Invoices';
import Stats from './pages/Stats';
import Settings from './pages/Settings';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { HotelProvider } from './context/HotelContext';
import { Toaster } from 'sonner';
import ErrorBoundary from './components/ErrorBoundary';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <HotelProvider>
          <AuthProvider>
            <BrowserRouter>
          <Toaster position="top-right" expand={false} richColors />
          <Routes>
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          
          <Route 
            element={
              <ProtectedRoute>
                <Layout title="Tổng quan" />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Dashboard />} />
          </Route>
          
          <Route 
            element={
              <ProtectedRoute>
                <Layout title="Quản lý phòng" />
              </ProtectedRoute>
            }
          >
            <Route path="/rooms" element={<Rooms />} />
          </Route>
          
          <Route 
            element={
              <ProtectedRoute>
                <Layout title="Quản lý đặt phòng" />
              </ProtectedRoute>
            }
          >
            <Route path="/bookings" element={<Bookings />} />
          </Route>
          
          <Route 
            element={
              <ProtectedRoute>
                <Layout title="Quản lý khách hàng" />
              </ProtectedRoute>
            }
          >
            <Route path="/customers" element={<Customers />} />
          </Route>
          
          <Route 
            element={
              <ProtectedRoute>
                <Layout title="Quản lý nhân viên" />
              </ProtectedRoute>
            }
          >
            <Route path="/staff" element={<Staff />} />
          </Route>
          
          <Route 
            element={
              <ProtectedRoute>
                <Layout title="Quản lý dịch vụ" />
              </ProtectedRoute>
            }
          >
            <Route path="/services" element={<Services />} />
          </Route>
          
          <Route 
            element={
              <ProtectedRoute>
                <Layout title="Hóa đơn" />
              </ProtectedRoute>
            }
          >
            <Route path="/invoices" element={<Invoices />} />
          </Route>
          
          <Route 
            element={
              <ProtectedRoute>
                <Layout title="Thống kê" />
              </ProtectedRoute>
            }
          >
            <Route path="/stats" element={<Stats />} />
          </Route>
          
          <Route 
            element={
              <ProtectedRoute>
                <Layout title="Cài đặt" />
              </ProtectedRoute>
            }
          >
            <Route path="/settings" element={<Settings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
          </AuthProvider>
        </HotelProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
