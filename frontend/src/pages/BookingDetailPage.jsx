import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { bookingAPI, ratingAPI, paymentAPI } from '../services/api'
import { MapPin, Star, Phone, Shield, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const STATUS_COLOR = {
  PENDING:'warning', ACCEPTED:'info', ONGOING:'primary',
  COMPLETED:'success', CANCELLED:'danger', DRIVER_ARRIVED:'info'
}

export default function BookingDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [rated, setRated] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    bookingAPI.getById(id).then(r => setBooking(r.data.data)).finally(() => setLoading(false))
  }, [id])

  const cancel = async () => {
    if (!window.confirm('Cancel this ride?')) return
    setCancelling(true)
    try {
      const res = await bookingAPI.cancel(id, 'Cancelled by customer')
      setBooking(res.data.data)
      toast.success('Ride cancelled')
    } catch { toast.error('Cannot cancel this ride') }
    finally { setCancelling(false) }
  }

  const submitRating = async () => {
    if (!rating) { toast.error('Please select a rating'); return }
    try {
      await ratingAPI.submit({ bookingId: parseInt(id), rating, comment })
      setRated(true)
      toast.success('Thanks for your feedback! ⭐')
    } catch { toast.error('Rating submission failed') }
  }

  if (loading) return <div className="page-loader"><div className="spinner" /><p>Loading booking…</p></div>
  if (!booking) return <div className="page-loader"><p>Booking not found.</p><Link to="/rides">Back to rides</Link></div>

  const canCancel = ['PENDING', 'ACCEPTED'].includes(booking.status)
  const canRate   = booking.status === 'COMPLETED' && user?.role === 'CUSTOMER' && !rated

  return (
    <div className="page fade-in" style={{ maxWidth: 680 }}>
      <div className="page-title-row">
        <div>
          <Link to="/rides" className="back-link">← My Rides</Link>
          <h2 style={{ marginTop: 6 }}>Booking {booking.bookingRef}</h2>
        </div>
        <span className={`badge badge-${STATUS_COLOR[booking.status] || 'gray'}`} style={{ fontSize: 14, padding: '6px 14px' }}>
          {booking.status.replace('_', ' ')}
        </span>
      </div>

      {/* Route card */}
      <div className="card mb-4">
        <div className="card-body">
          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, paddingTop: 4 }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--success)' }} />
              <div style={{ width: 2, height: 40, background: 'var(--border)' }} />
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--danger)' }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>PICKUP</div>
                <div style={{ fontWeight: 600 }}>{booking.pickupAddress}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>DROP</div>
                <div style={{ fontWeight: 600 }}>{booking.dropAddress}</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
            {[
              { label: 'Category', value: `${booking.vehicleCategory}` },
              { label: 'Distance', value: booking.distanceKm ? `${booking.distanceKm} km` : '—' },
              { label: 'Payment', value: booking.paymentMethod },
            ].map(({ label, value }) => (
              <div key={label}>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
                <div style={{ fontWeight: 600 }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fare */}
      <div className="card mb-4">
        <div className="card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h4>Fare Breakdown</h4>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { label: 'Estimated Fare', value: `₹${booking.estimatedFare}` },
              booking.promoDiscount > 0 && { label: `Promo (${booking.promoCode})`, value: `-₹${booking.promoDiscount}`, color: 'var(--success)' },
              booking.surgeMultiplier > 1 && { label: 'Surge Multiplier', value: `${booking.surgeMultiplier}x` },
              { label: 'Actual Fare', value: `₹${booking.actualFare || booking.estimatedFare}`, bold: true },
            ].filter(Boolean).map(({ label, value, color, bold }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: bold ? 16 : 14, fontWeight: bold ? 700 : 400, color: color || 'var(--text-primary)', borderTop: bold ? '1px solid var(--border)' : 'none', paddingTop: bold ? 8 : 0 }}>
                <span style={{ color: bold ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{label}</span>
                <span style={{ color: bold ? 'var(--primary)' : color || 'inherit' }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Driver */}
      {booking.driver && (
        <div className="card mb-4">
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
              {booking.driver.user?.name?.[0]}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{booking.driver.user?.name}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                ⭐ {booking.driver.avgRating} · {booking.driver.vehicleNumber}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                {booking.driver.vehicleColor} {booking.driver.vehicleModel}
              </div>
            </div>
            {booking.otp && (
              <div style={{ textAlign: 'center', background: 'rgba(255,107,0,.1)', padding: '10px 16px', borderRadius: 12 }}>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Your OTP</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary)', letterSpacing: 4 }}>{booking.otp}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rating */}
      {canRate && (
        <div className="card mb-4">
          <div className="card-body">
            <h4 style={{ marginBottom: 16 }}>Rate Your Ride</h4>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              {[1,2,3,4,5].map(n => (
                <button key={n} onClick={() => setRating(n)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 32, filter: n <= rating ? 'none' : 'grayscale(1)' }}>⭐</button>
              ))}
            </div>
            <textarea className="form-control" rows={2} placeholder="Share your experience (optional)…"
              value={comment} onChange={e => setComment(e.target.value)} style={{ marginBottom: 12 }} />
            <button className="btn btn-primary" onClick={submitRating}>Submit Rating</button>
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: 12 }}>
        {canCancel && (
          <button className="btn btn-danger" onClick={cancel} disabled={cancelling}>
            {cancelling ? <><span className="spinner spinner-sm" /> Cancelling…</> : <><X size={16} /> Cancel Ride</>}
          </button>
        )}
        <Link to="/rides" className="btn btn-secondary">← Back to Rides</Link>
        {booking.status === 'COMPLETED' && (
          <Link to={`/payments/invoice/${booking.id}`} className="btn btn-secondary">📄 Invoice</Link>
        )}
      </div>
    </div>
  )
}
