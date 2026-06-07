import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Clock, Wallet, Star, Plus, ArrowRight, TrendingUp, Car } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { bookingAPI, paymentAPI } from '../services/api'
import './DashboardPage.css'

const STATUS_COLOR = {
  PENDING:'warning', ACCEPTED:'info', ONGOING:'primary',
  COMPLETED:'success', CANCELLED:'danger', DRIVER_ARRIVED:'info'
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [recentRides, setRecentRides] = useState([])
  const [balance, setBalance] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      bookingAPI.myBookings(0, 5),
      paymentAPI.walletBalance(),
    ]).then(([ridesRes, walletRes]) => {
      setRecentRides(ridesRes.data.data?.content || [])
      setBalance(walletRes.data.data?.balance || 0)
    }).finally(() => setLoading(false))
  }, [])

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const completed = recentRides.filter(r => r.status === 'COMPLETED').length
  const totalSpent = recentRides
    .filter(r => r.status === 'COMPLETED' && r.actualFare)
    .reduce((s, r) => s + parseFloat(r.actualFare), 0)

  return (
    <div className="dashboard fade-in">
      {/* Welcome */}
      <div className="dashboard-welcome">
        <div className="welcome-text">
          <p className="greeting">{greeting()},</p>
          <h1>{user?.name?.split(' ')[0]} 👋</h1>
          <p className="welcome-sub">Ready for your next ride?</p>
        </div>
        <Link to="/book" className="btn btn-primary btn-lg quick-book-btn">
          <Plus size={20} /> Book a Ride
        </Link>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { icon: '💳', label: 'Wallet Balance', value: `₹${parseFloat(balance).toFixed(2)}`, color: 'green', link: '/wallet' },
          { icon: '🚕', label: 'Total Rides', value: recentRides.length, color: 'blue', link: '/rides' },
          { icon: '✅', label: 'Completed', value: completed, color: 'orange', link: '/rides' },
          { icon: '💸', label: 'Total Spent', value: `₹${totalSpent.toFixed(0)}`, color: 'purple', link: '/rides' },
        ].map(stat => (
          <Link to={stat.link} key={stat.label} className={`stat-card stat-${stat.color}`}>
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-info">
              <div className="stat-value">{loading ? '—' : stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
            <ArrowRight size={16} className="stat-arrow" />
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="section-title">Quick Actions</div>
      <div className="quick-actions">
        {[
          { to: '/book', icon: '🚗', label: 'Book Mini', sub: 'From ₹80' },
          { to: '/book', icon: '🚙', label: 'Book Sedan', sub: 'From ₹120' },
          { to: '/book', icon: '🚐', label: 'Book SUV', sub: 'From ₹180' },
          { to: '/book?schedule=1', icon: '📅', label: 'Schedule', sub: 'Plan ahead' },
        ].map(a => (
          <Link to={a.to} key={a.label} className="quick-action-card">
            <div className="qa-icon">{a.icon}</div>
            <div className="qa-text">
              <div className="qa-label">{a.label}</div>
              <div className="qa-sub">{a.sub}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Rides */}
      <div className="section-title" style={{ marginTop: 32 }}>
        Recent Rides
        <Link to="/rides" className="see-all">See all <ArrowRight size={14} /></Link>
      </div>

      {loading ? <div className="page-loader"><div className="spinner" /><p>Loading rides…</p></div>
      : recentRides.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🚕</div>
          <h3>No rides yet</h3>
          <p>Book your first ride and enjoy ₹50 off with WELCOME50!</p>
          <Link to="/book" className="btn btn-primary">Book Now</Link>
        </div>
      ) : (
        <div className="rides-list">
          {recentRides.map(ride => (
            <Link to={`/rides/${ride.id}`} key={ride.id} className="ride-card">
              <div className="ride-icon">🚕</div>
              <div className="ride-info">
                <div className="ride-route">
                  <span className="pickup-dot" />
                  <span className="route-text">{ride.pickupAddress?.substring(0, 35)}…</span>
                </div>
                <div className="ride-route">
                  <span className="drop-dot" />
                  <span className="route-text">{ride.dropAddress?.substring(0, 35)}…</span>
                </div>
                <div className="ride-meta">
                  <span className="ride-date">{new Date(ride.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                  <span className="ride-ref">{ride.bookingRef}</span>
                </div>
              </div>
              <div className="ride-right">
                <div className="ride-fare">₹{ride.actualFare || ride.estimatedFare}</div>
                <span className={`badge badge-${STATUS_COLOR[ride.status] || 'gray'}`}>{ride.status}</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Promo Banner */}
      <div className="promo-banner">
        <div className="promo-text">
          <div className="promo-tag">🎁 Limited Offer</div>
          <h3>Get 20% off on your next ride!</h3>
          <p>Use code <strong>TAXIGO20</strong> · Valid for 6 months</p>
        </div>
        <Link to="/book" className="btn" style={{ background: '#fff', color: 'var(--primary)', fontWeight: 700 }}>
          Book Now
        </Link>
      </div>
    </div>
  )
}
