import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Car, Home, MapPin, Clock, User, Wallet, Bell, LayoutDashboard, Users, Truck, BookOpen, X, ChevronRight, LogOut, Shield } from 'lucide-react'
import './Sidebar.css'

const customerNav = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/book',      label: 'Book a Ride', icon: MapPin },
  { to: '/rides',     label: 'My Rides',    icon: Clock },
  { to: '/wallet',    label: 'Wallet',      icon: Wallet },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile',   label: 'Profile',     icon: User },
]

const driverNav = [
  { to: '/driver/dashboard', label: 'Dashboard',   icon: LayoutDashboard },
  { to: '/driver/rides',     label: 'My Rides',    icon: Clock },
  { to: '/wallet',           label: 'Earnings',    icon: Wallet },
  { to: '/notifications',    label: 'Notifications', icon: Bell },
  { to: '/profile',          label: 'Profile',     icon: User },
]

const adminNav = [
  { to: '/admin',            label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/admin/users',      label: 'Users',      icon: Users },
  { to: '/admin/drivers',    label: 'Drivers',    icon: Truck },
  { to: '/admin/bookings',   label: 'Bookings',   icon: BookOpen },
  { to: '/notifications',    label: 'Notifications', icon: Bell },
]

export default function Sidebar({ open, mobile, onClose }) {
  const { user, logout, isAdmin, isDriver } = useAuth()
  const navigate = useNavigate()

  const navItems = isAdmin ? adminNav : isDriver ? driverNav : customerNav
  const roleLabel = isAdmin ? 'Admin' : isDriver ? 'Driver' : 'Customer'
  const roleBadgeClass = isAdmin ? 'role-admin' : isDriver ? 'role-driver' : 'role-customer'

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">🚕</div>
        <div className="logo-text">
          <span className="logo-name">TaxiGo</span>
          <span className="logo-tagline">India's Smart Cab</span>
        </div>
        {mobile && (
          <button className="btn btn-icon sidebar-close" onClick={onClose}>
            <X size={18} />
          </button>
        )}
      </div>

      {/* User info */}
      <div className="sidebar-user">
        <div className="user-avatar">
          {user?.profileImage
            ? <img src={user.profileImage} alt={user.name} />
            : <span>{user?.name?.[0]?.toUpperCase()}</span>}
        </div>
        <div className="user-info">
          <span className="user-name">{user?.name}</span>
          <span className={`user-role ${roleBadgeClass}`}>{roleLabel}</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Menu</div>
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Icon size={18} className="nav-icon" />
            <span className="nav-label">{label}</span>
            <ChevronRight size={14} className="nav-arrow" />
          </NavLink>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="sidebar-bottom">
        {isAdmin && (
          <div className="admin-badge">
            <Shield size={14} />
            Admin Panel
          </div>
        )}
        <button className="nav-item logout-btn" onClick={logout}>
          <LogOut size={18} className="nav-icon" />
          <span className="nav-label">Logout</span>
        </button>
      </div>
    </aside>
  )
}
