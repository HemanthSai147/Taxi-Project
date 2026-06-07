import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { bookingAPI } from '../services/api'
import { Clock, ChevronRight, Filter } from 'lucide-react'

const STATUS_META = {
  PENDING:       { badge: 'badge-warning',  label: 'Pending' },
  ACCEPTED:      { badge: 'badge-info',     label: 'Accepted' },
  DRIVER_ARRIVED:{ badge: 'badge-info',     label: 'Driver Arrived' },
  ONGOING:       { badge: 'badge-primary',  label: 'Ongoing' },
  COMPLETED:     { badge: 'badge-success',  label: 'Completed' },
  CANCELLED:     { badge: 'badge-danger',   label: 'Cancelled' },
}

export default function RideHistoryPage() {
  const [rides, setRides]       = useState([])
  const [page, setPage]         = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading]   = useState(true)
  const [filter, setFilter]     = useState('ALL')

  useEffect(() => {
    setLoading(true)
    bookingAPI.myBookings(page, 10).then(res => {
      setRides(res.data.data?.content || [])
      setTotalPages(res.data.data?.totalPages || 0)
    }).finally(() => setLoading(false))
  }, [page])

  const filtered = filter === 'ALL' ? rides : rides.filter(r => r.status === filter)

  return (
    <div className="page fade-in">
      <div className="page-title-row">
        <h2>My Rides</h2>
        <Link to="/book" className="btn btn-primary btn-sm">+ New Ride</Link>
      </div>

      {/* Filters */}
      <div className="filter-tabs">
        {['ALL', 'COMPLETED', 'ONGOING', 'PENDING', 'CANCELLED'].map(f => (
          <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'ALL' ? 'All Rides' : STATUS_META[f]?.label || f}
          </button>
        ))}
      </div>

      {loading ? <div className="page-loader"><div className="spinner" /><p>Loading rides…</p></div>
      : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🚕</div>
          <h3>No rides found</h3>
          <p>{filter === 'ALL' ? "You haven't booked any rides yet." : `No ${filter.toLowerCase()} rides.`}</p>
          <Link to="/book" className="btn btn-primary">Book a Ride</Link>
        </div>
      ) : (
        <>
          <div className="rides-table-wrap card">
            <table className="table">
              <thead>
                <tr>
                  <th>Booking Ref</th>
                  <th>Route</th>
                  <th>Category</th>
                  <th>Fare</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(ride => {
                  const meta = STATUS_META[ride.status] || { badge: 'badge-gray', label: ride.status }
                  return (
                    <tr key={ride.id}>
                      <td><span className="booking-ref">{ride.bookingRef}</span></td>
                      <td>
                        <div className="route-cell">
                          <span className="route-from">📍 {ride.pickupAddress?.substring(0, 25)}…</span>
                          <span className="route-to">🏁 {ride.dropAddress?.substring(0, 25)}…</span>
                        </div>
                      </td>
                      <td><span className="badge badge-gray">{ride.vehicleCategory}</span></td>
                      <td className="fw-bold">₹{ride.actualFare || ride.estimatedFare}</td>
                      <td className="text-muted">
                        {new Date(ride.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td><span className={`badge ${meta.badge}`}>{meta.label}</span></td>
                      <td>
                        <Link to={`/rides/${ride.id}`} className="btn btn-secondary btn-sm">
                          <ChevronRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p - 1)} disabled={page === 0}>← Prev</button>
              <span className="page-info">Page {page + 1} of {totalPages}</span>
              <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages - 1}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
