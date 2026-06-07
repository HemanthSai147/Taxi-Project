import { useState, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header  from './Header'
import { useAuth } from '../../context/AuthContext'
import './Layout.css'

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobile, setMobile] = useState(window.innerWidth < 768)
  const { user } = useAuth()
  const location = useLocation()

  useEffect(() => {
    const onResize = () => {
      const isMobile = window.innerWidth < 768
      setMobile(isMobile)
      if (isMobile) setSidebarOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Apply dark mode
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', user?.darkMode ? 'dark' : 'light')
  }, [user?.darkMode])

  // Close mobile sidebar on route change
  useEffect(() => {
    if (mobile) setSidebarOpen(false)
  }, [location.pathname, mobile])

  return (
    <div className={`app-layout ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      {mobile && sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}
      <Sidebar open={sidebarOpen} mobile={mobile} onClose={() => setSidebarOpen(false)} />
      <div className="main-area">
        <Header onMenuClick={() => setSidebarOpen(o => !o)} />
        <main className="page-content fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
