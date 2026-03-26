import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import HomePage from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PricingPage from './pages/PricingPage';
import CharitiesPage from './pages/CharitiesPage';
import DrawsPage from './pages/DrawsPage';
import DashboardLayout from './pages/dashboard/DashboardLayout';
import DashboardHome from './pages/dashboard/DashboardHome';
import ScoresPage from './pages/dashboard/ScoresPage';
import MyCharityPage from './pages/dashboard/MyCharityPage';
import WinningsPage from './pages/dashboard/WinningsPage';
import DrawHistoryPage from './pages/dashboard/DrawHistoryPage';
import SettingsPage from './pages/dashboard/SettingsPage';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminDraws from './pages/admin/AdminDraws';
import AdminCharities from './pages/admin/AdminCharities';
import AdminWinners from './pages/admin/AdminWinners';
import AdminReports from './pages/admin/AdminReports';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#0a0a0a' }}>
      <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid rgba(255,255,255,.1)', borderTopColor: '#b8e04a', animation: 'spin .7s linear infinite' }} />
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { profile, loading } = useAuth();
  if (loading) return null;
  return profile?.role === 'admin' ? children : <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a1a',
              color: '#f5f0e8',
              border: '1px solid rgba(255,255,255,.1)',
              fontFamily: "'DM Sans', sans-serif",
            },
            success: { iconTheme: { primary: '#b8e04a', secondary: '#0a0a0a' } },
            error:   { iconTheme: { primary: '#e05c3a', secondary: '#0a0a0a' } },
          }}
        />
        <Routes>
          {/* Public */}
          <Route path="/"          element={<HomePage />} />
          <Route path="/login"     element={<LoginPage />} />
          <Route path="/register"  element={<RegisterPage />} />
          <Route path="/pricing"   element={<PricingPage />} />
          <Route path="/charities" element={<CharitiesPage />} />
          <Route path="/draws"     element={<DrawsPage />} />

          {/* Member Dashboard */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
            <Route index                element={<DashboardHome />} />
            <Route path="scores"        element={<ScoresPage />} />
            <Route path="charity"       element={<MyCharityPage />} />
            <Route path="winnings"      element={<WinningsPage />} />
            <Route path="draws"         element={<DrawHistoryPage />} />
            <Route path="settings"      element={<SettingsPage />} />
          </Route>

          {/* Admin Panel */}
          <Route path="/admin" element={<ProtectedRoute><AdminRoute><AdminLayout /></AdminRoute></ProtectedRoute>}>
            <Route index                element={<AdminDashboard />} />
            <Route path="users"         element={<AdminUsers />} />
            <Route path="draws"         element={<AdminDraws />} />
            <Route path="charities"     element={<AdminCharities />} />
            <Route path="winners"       element={<AdminWinners />} />
            <Route path="reports"       element={<AdminReports />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}