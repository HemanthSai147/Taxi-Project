import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI } from '../../services/api'
import { RefreshCw } from 'lucide-react'

const STATUS_BADGE = {
  PENDING: 'badge-warning', ACCEPTED: 'badge-info', DRIVER_ARRIVED: 'badge-info',
  ONGOING: 'badge-primary', COMPLETED: 'badge-success', CANCELLED: 'badge-danger',
}

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([])
  const [page, setPage]         = useState(0)
  const [total, setTotal]       = useState(0)
  const [loading, setLoading]   = useState(true)

  const load = (p = 0) => {
    setLoading(true)
    adminAPI.bookings(p).then(r => {
      setBookings(r.data.data?.content || [])
      setTotal(r.data.data?.totalPages || 0)
      setPage(p)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  return (
    <div className="page fade-in">
      <div className="page-title-row">
        <h2>All Bookings</h2>
        <button className="btn btn-secondary btn-sm" onClick={() => load(page)}><RefreshCw size={14} /></button>
      </div>
      <div className="card">
        {loading ? <div className="page-loader"><div className="spinner" /></div> : (
          <table className="table">
            <thead>
              <tr>
                <th>Ref</th><th>Customer</th><th>Driver</th><th>Route</th>
                <th>Category</th><th>Fare</th><th>Payment</th><th>Date</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id}>
                  <td style={{ fontWeight: 700, color: 'var(--primary)', whiteSpace: 'nowrap' }}>{b.bookingRef}</td>
                  <td style={{ fontSize: 13 }}>{b.customer?.name || '—'}</td>
                  <td style={{ fontSize: 13 }}>{b.driver?.user?.name || <span style={{ color: 'var(--text-secondary)' }}>Unassigned</span>}</td>
                  <td>
                    <div style={{ fontSize: 12 }}>📍 {b.pickupAddress?.substring(0, 22)}…</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>🏁 {b.dropAddress?.substring(0, 22)}…</div>
                  </td>
                  <td><span className="badge badge-gray">{b.vehicleCategory}</span></td>
                  <td style={{ fontWeight: 700 }}>₹{b.actualFare || b.estimatedFare}</td>
                  <td><span className="badge badge-gray" style={{ fontSize: 10 }}>{b.paymentMethod}</span></td>
                  <td style={{ fontSize: 12, whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                    {new Date(b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td><span className={`badge ${STATUS_BADGE[b.status] || 'badge-gray'}`}>{b.status}</span></td>
                  <td>
                    <Link to={`/rides/${b.id}`} className="btn btn-secondary btn-sm">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {total > 1 && (
          <div className="card-footer">
            <div className="pagination">
              <button className="btn btn-secondary btn-sm" onClick={() => load(page - 1)} disabled={page === 0}>← Prev</button>
              <span className="page-info">Page {page + 1} of {total}</span>
              <button className="btn btn-secondary btn-sm" onClick={() => load(page + 1)} disabled={page >= total - 1}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
