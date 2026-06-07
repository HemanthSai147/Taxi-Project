import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, Bell, Sun, Moon, Search, ChevronDown, User, LogOut, Settings } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { notificationAPI, userAPI } from '../../services/api'
import './Header.css'

export default function Header({ onMenuClick }) {
  const { user, logout, updateUser } = useAuth()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [unreadCount, setUnreadCount]   = useState(0)
  const dropRef = useRef()
  const navigate = useNavigate()

  useEffect(() => {
    notificationAPI.unreadCount().then(r => setUnreadCount(r.data.data?.count || 0)).catch(() => {})
  }, [])

  useEffect(() => {
    const handler = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropdownOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const toggleDarkMode = async () => {
    try {
      const res = await userAPI.updateProfile({ name: user.name, darkMode: !user.darkMode })
      updateUser(res.data.data)
    } catch {}
  }

  return (
    <header className="app-header">
      <button className="btn btn-icon header-menu-btn" onClick={onMenuClick}>
        <Menu size={20} />
      </button>

      <div className="header-search">
        <Search size={16} className="search-icon" />
        <input placeholder="Search bookings, riders…" className="search-input" />
      </div>

      <div className="header-actions">
        {/* Dark mode */}
        <button className="btn btn-icon header-icon-btn" onClick={toggleDarkMode} title="Toggle theme">
          {user?.darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications */}
        <Link to="/notifications" className="btn btn-icon header-icon-btn notif-btn">
          <Bell size={18} />
          {unreadCount > 0 && <span className="notif-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}
        </Link>

        {/* User dropdown */}
        <div className="header-user" ref={dropRef}>
          <button className="user-trigger" onClick={() => setDropdownOpen(o => !o)}>
            <div className="header-avatar">
              {user?.profileImage
                ? <img src={user.profileImage} alt="" />
                : <span>{user?.name?.[0]?.toUpperCase()}</span>}
            </div>
            <span className="header-name">{user?.name?.split(' ')[0]}</span>
            <ChevronDown size={14} className={`dropdown-caret ${dropdownOpen ? 'open' : ''}`} />
          </button>

          {dropdownOpen && (
            <div className="user-dropdown fade-in">
              <div className="dropdown-header">
                <div className="dh-name">{user?.name}</div>
                <div className="dh-email">{user?.email}</div>
              </div>
              <Link to="/profile"  className="dropdown-item" onClick={() => setDropdownOpen(false)}><User size={15} /> Profile</Link>
              <Link to="/wallet"   className="dropdown-item" onClick={() => setDropdownOpen(false)}><Settings size={15} /> Wallet</Link>
              <div className="dropdown-divider" />
              <button className="dropdown-item danger" onClick={logout}><LogOut size={15} /> Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
