import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { driverAPI } from '../services/api'

const STATUS_META = {
  PENDING:{ badge:'badge-warning', label:'Pending' }, ACCEPTED:{ badge:'badge-info', label:'Accepted' },
  ONGOING:{ badge:'badge-primary', label:'Ongoing' }, COMPLETED:{ badge:'badge-success', label:'Completed' },
  CANCELLED:{ badge:'badge-danger', label:'Cancelled' },
}

export default function DriverRidesPage() {
  const [rides, setRides] = useState([])
  const [page, setPage]   = useState(0)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    driverAPI.myRides(page, 10).then(r => {
      setRides(r.data.data?.content || [])
      setTotal(r.data.data?.totalPages || 0)
    }).finally(() => setLoading(false))
  }, [page])

  return (
    <div className="page fade-in">
      <h2 style={{ marginBottom: 24 }}>My Rides</h2>
      {loading ? <div className="page-loader"><div className="spinner" /></div>
      : rides.length === 0 ? (
        <div className="empty-state card"><div className="empty-icon">🚕</div><h3>No rides yet</h3><p>Go online to start receiving ride requests.</p></div>
      ) : (
        <>
          <div className="card">
            <table className="table">
              <thead><tr><th>Ref</th><th>Route</th><th>Fare</th><th>Date</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {rides.map(r => {
                  const meta = STATUS_META[r.status] || { badge: 'badge-gray', label: r.status }
                  return (
                    <tr key={r.id}>
                      <td><span style={{ fontWeight: 600, color: 'var(--primary)' }}>{r.bookingRef}</span></td>
                      <td>
                        <div style={{ fontSize: 13 }}>📍 {r.pickupAddress?.substring(0, 25)}…</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>🏁 {r.dropAddress?.substring(0, 25)}…</div>
                      </td>
                      <td className="fw-bold">₹{r.actualFare || r.estimatedFare}</td>
                      <td className="text-muted">{new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                      <td><span className={`badge ${meta.badge}`}>{meta.label}</span></td>
                      <td><Link to={`/rides/${r.id}`} className="btn btn-secondary btn-sm">View</Link></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {total > 1 && (
            <div className="pagination">
              <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p - 1)} disabled={page === 0}>← Prev</button>
              <span className="page-info">Page {page + 1} of {total}</span>
              <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p + 1)} disabled={page >= total - 1}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
