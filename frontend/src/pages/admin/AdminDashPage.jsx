import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI } from '../../services/api'
import { Users, Truck, BookOpen, TrendingUp, Clock, CheckCircle, XCircle, DollarSign } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

export default function AdminDashPage() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminAPI.dashboard().then(r => setStats(r.data.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page-loader"><div className="spinner" /><p>Loading dashboard…</p></div>
  if (!stats) return null

  const statCards = [
    { icon: Users,      label: 'Total Customers', value: stats.totalUsers,    color: '#3b82f6', bg: '#dbeafe' },
    { icon: Truck,      label: 'Total Drivers',   value: stats.totalDrivers,  color: '#8b5cf6', bg: '#ede9fe' },
    { icon: BookOpen,   label: 'Total Bookings',  value: stats.totalBookings, color: '#FF6B00', bg: '#fff7ed' },
    { icon: Clock,      label: 'Pending Drivers', value: stats.pendingDrivers, color: '#f59e0b', bg: '#fef3c7' },
    { icon: TrendingUp, label: "Today's Rides",   value: stats.todayBookings, color: '#10b981', bg: '#d1fae5' },
    { icon: CheckCircle,label: 'Active Rides',    value: stats.activeBookings, color: '#06b6d4', bg: '#cffafe' },
    { icon: DollarSign, label: 'Month Revenue',   value: `₹${parseInt(stats.monthRevenue || 0).toLocaleString('en-IN')}`, color: '#10b981', bg: '#d1fae5' },
    { icon: BookOpen,   label: 'Month Bookings',  value: stats.monthBookings, color: '#6366f1', bg: '#e0e7ff' },
  ]

  const barData = [
    { name: 'Today', rides: stats.todayBookings },
    { name: 'This Month', rides: stats.monthBookings },
    { name: 'Total', rides: stats.totalBookings },
  ]

  const pieData = [
    { name: 'Completed', value: stats.totalBookings - stats.activeBookings - 10, color: '#10b981' },
    { name: 'Active', value: stats.activeBookings, color: '#FF6B00' },
    { name: 'Cancelled', value: 10, color: '#ef4444' },
  ]

  return (
    <div className="page fade-in">
      <div className="page-title-row">
        <div>
          <h2>Admin Dashboard</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>TaxiGo platform overview</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/admin/drivers?status=PENDING" className="btn btn-primary btn-sm">
            ⚠️ {stats.pendingDrivers} Pending Approvals
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
        {statCards.map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="card" style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={22} color={color} />
            </div>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 28 }}>
        <div className="card">
          <div className="card-header"><h4>Bookings Overview</h4></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData}>
                <XAxis dataKey="name" tick={{ fontSize: 13 }} />
                <YAxis tick={{ fontSize: 13 }} />
                <Tooltip />
                <Bar dataKey="rides" fill="var(--primary)" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><h4>Ride Status</h4></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
              {pieData.map(p => (
                <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: p.color }} />
                  {p.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {[
          { to: '/admin/users', icon: '👥', label: 'Manage Users', desc: `${stats.totalUsers} registered customers` },
          { to: '/admin/drivers', icon: '🚕', label: 'Manage Drivers', desc: `${stats.pendingDrivers} pending approvals` },
          { to: '/admin/bookings', icon: '📋', label: 'All Bookings', desc: `${stats.totalBookings} total bookings` },
        ].map(({ to, icon, label, desc }) => (
          <Link key={to} to={to} className="card" style={{ padding: '20px 24px', textDecoration: 'none', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 16, transition: 'all .2s' }}>
            <span style={{ fontSize: 32 }}>{icon}</span>
            <div>
              <div style={{ fontWeight: 700 }}>{label}</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{desc}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
