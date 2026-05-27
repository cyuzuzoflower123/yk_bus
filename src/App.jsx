import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import BusesPage from './pages/BusesPage.jsx';
import SchedulesPage from './pages/SchedulesPage.jsx';
import BookingsPage from './pages/BookingsPage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import MyBookingsPage from './pages/MyBookingsPage.jsx';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.userRole !== role) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.userRole === 'manager' ? '/buses' : '/search'} replace />;
}

function AppRoutes() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/buses" element={<ProtectedRoute role="manager"><BusesPage /></ProtectedRoute>} />
        <Route path="/schedules" element={<ProtectedRoute role="manager"><SchedulesPage /></ProtectedRoute>} />
        <Route path="/bookings" element={<ProtectedRoute role="manager"><BookingsPage /></ProtectedRoute>} />
        <Route path="/report" element={<ProtectedRoute role="manager"><ReportPage /></ProtectedRoute>} />
        <Route path="/search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
        <Route path="/my-bookings" element={<ProtectedRoute><MyBookingsPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
