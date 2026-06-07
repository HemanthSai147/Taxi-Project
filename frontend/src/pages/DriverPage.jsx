import { useState, useEffect } from 'react'
import { driverAPI, bookingAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { ToggleLeft, ToggleRight, Navigation, TrendingUp, Star } from 'lucide-react'
import toast from 'react-hot-toast'

export default function DriverPage() {
  const { user } = useAuth()
  const [driver, setDriver] = useState(null)
  const [pendingRides, setPendingRides] = useState([])
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState(false)

  useEffect(() => {
    driverAPI.getProfile().then(r => setDriver(r.data.data)).finally(() => setLoading(false))
  }, [])

  const toggle = async () => {
    setToggling(true)
    try {
      const res = await driverAPI.toggleAvailability()
      setDriver(res.data.data)
      toast.success(res.data.data.isAvailable ? '🟢 You are now Online' : '🔴 You are now Offline')
    } catch (e) { toast.error(e.response?.data?.error || 'Failed') }
    finally { setToggling(false) }
  }

  const accept = async id => {
    try {
      await bookingAPI.accept(id)
      toast.success('Ride accepted!')
      setPendingRides(r => r.filter(x => x.id !== id))
    } catch { toast.error('Failed to accept ride') }
  }

  if (loading) return <div className="page-loader"><div className="spinner" /><p>Loading dashboard…</p></div>
  if (!driver) return <div className="page-loader"><p>Driver profile not found.</p></div>

  const isApproved = driver.approvalStatus === 'APPROVED'

  return (
    <div className="page fade-in" style={{ maxWidth: 800 }}>
      <h2 style={{ marginBottom: 24 }}>Driver Dashboard</h2>

      {/* Status banner */}
      {!isApproved && (
        <div style={{ background: driver.approvalStatus === 'PENDING' ? '#fef3c7' : '#fee2e2', border: `1px solid ${driver.approvalStatus === 'PENDING' ? '#fcd34d' : '#fca5a5'}`, borderRadius: 14, padding: '16px 20px', marginBottom: 24, display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ fontSize: 24 }}>{driver.approvalStatus === 'PENDING' ? '⏳' : '❌'}</span>
          <div>
            <div style={{ fontWeight: 700 }}>{driver.approvalStatus === 'PENDING' ? 'Account Under Review' : 'Application Rejected'}</div>
            <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
              {driver.approvalStatus === 'PENDING' ? 'Admin is reviewing your documents. You\'ll be notified once approved.' : driver.rejectionReason || 'Contact support for details.'}
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { icon: '🚕', label: 'Total Rides', value: driver.totalRides },
          { icon: '💰', label: 'Earnings', value: `₹${parseFloat(driver.totalEarnings || 0).toFixed(0)}` },
          { icon: '⭐', label: 'Rating', value: parseFloat(driver.avgRating || 0).toFixed(1) },
          { icon: '📝', label: 'Reviews', value: driver.ratingCount },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: '18px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Online Toggle */}
      {isApproved && (
        <div style={{ background: driver.isAvailable ? 'rgba(16,185,129,.08)' : 'var(--card)', border: `1px solid ${driver.isAvailable ? 'rgba(16,185,129,.3)' : 'var(--border)'}`, borderRadius: 16, padding: '20px 24px', marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>
              {driver.isAvailable ? '🟢 Online — Accepting rides' : '🔴 Offline'}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              {driver.isAvailable ? 'You\'re visible to customers. Go offline to stop receiving requests.' : 'Go online to start accepting ride requests.'}
            </div>
          </div>
          <button onClick={toggle} disabled={toggling} style={{ background: 'none', border: 'none', cursor: 'pointer', color: driver.isAvailable ? 'var(--success)' : 'var(--text-secondary)' }}>
            {toggling ? <span className="spinner" style={{ width: 36, height: 36 }} /> : driver.isAvailable ? <ToggleRight size={52} /> : <ToggleLeft size={52} />}
          </button>
        </div>
      )}

      {/* Vehicle info */}
      <div className="card">
        <div className="card-header"><h4>Vehicle Details</h4></div>
        <div className="card-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {[
            { label: 'Vehicle Number', value: driver.vehicleNumber },
            { label: 'Category', value: driver.vehicleCategory },
            { label: 'Make & Model', value: `${driver.vehicleMake} ${driver.vehicleModel}` },
            { label: 'Year & Color', value: `${driver.vehicleYear} · ${driver.vehicleColor}` },
          ].map(({ label, value }) => (
            <div key={label}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
              <div style={{ fontWeight: 600 }}>{value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
