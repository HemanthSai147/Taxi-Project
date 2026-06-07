import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/common/Layout'
import ProtectedRoute from './components/common/ProtectedRoute'

// Pages – lazy-ish imports (inline for simplicity)
import LandingPage     from './pages/LandingPage'
import LoginPage       from './pages/LoginPage'
import RegisterPage    from './pages/RegisterPage'
import ForgotPage      from './pages/ForgotPage'
import ResetPage       from './pages/ResetPage'
import DashboardPage   from './pages/DashboardPage'
import BookingPage     from './pages/BookingPage'
import RideHistoryPage from './pages/RideHistoryPage'
import BookingDetailPage from './pages/BookingDetailPage'
import ProfilePage     from './pages/ProfilePage'
import WalletPage      from './pages/WalletPage'
import NotificationsPage from './pages/NotificationsPage'
import DriverPage      from './pages/DriverPage'
import DriverRidesPage from './pages/DriverRidesPage'
import AdminDashPage   from './pages/admin/AdminDashPage'
import AdminUsersPage  from './pages/admin/AdminUsersPage'
import AdminDriversPage from './pages/admin/AdminDriversPage'
import AdminBookingsPage from './pages/admin/AdminBookingsPage'
import DriverRegisterPage from './pages/DriverRegisterPage'
import NotFoundPage    from './pages/NotFoundPage'

function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <div className="spinner" />
      <p style={{ color: 'var(--text-secondary)' }}>Loading TaxiGo…</p>
    </div>
  )

  return (
    <Routes>
      {/* Public */}
      <Route path="/"              element={<LandingPage />} />
      <Route path="/login"         element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
      <Route path="/register"      element={user ? <Navigate to="/dashboard" /> : <RegisterPage />} />
      <Route path="/driver/register" element={<DriverRegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPage />} />
      <Route path="/reset-password"  element={<ResetPage />} />

      {/* Authenticated – Layout wraps all */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard"          element={<DashboardPage />} />
          <Route path="/book"               element={<BookingPage />} />
          <Route path="/rides"              element={<RideHistoryPage />} />
          <Route path="/rides/:id"          element={<BookingDetailPage />} />
          <Route path="/profile"            element={<ProfilePage />} />
          <Route path="/wallet"             element={<WalletPage />} />
          <Route path="/notifications"      element={<NotificationsPage />} />

          {/* Driver */}
          <Route path="/driver/dashboard"   element={<DriverPage />} />
          <Route path="/driver/rides"       element={<DriverRidesPage />} />

          {/* Admin */}
          <Route path="/admin"              element={<AdminDashPage />} />
          <Route path="/admin/users"        element={<AdminUsersPage />} />
          <Route path="/admin/drivers"      element={<AdminDriversPage />} />
          <Route path="/admin/bookings"     element={<AdminBookingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
