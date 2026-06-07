import { useState, useEffect } from 'react'
import { adminAPI } from '../../services/api'
import { CheckCircle, XCircle, Clock, Search } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUSES = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED']

export default function AdminDriversPage() {
  const [drivers, setDrivers] = useState([])
  const [page, setPage]       = useState(0)
  const [total, setTotal]     = useState(0)
  const [status, setStatus]   = useState('PENDING')
  const [loading, setLoading] = useState(true)
  const [reason, setReason]   = useState('')
  const [modal, setModal]     = useState(null) // { driverId, action }

  const load = (s = status, p = 0) => {
    setLoading(true)
    adminAPI.drivers(s === 'ALL' ? null : s, p)
      .then(r => {
        setDrivers(r.data.data?.content || [])
        setTotal(r.data.data?.totalPages || 0)
        setPage(p)
      }).finally(() => setLoading(false))
  }

  useEffect(() => { load(status) }, [status])

  const approve = async (id, action, rej = '') => {
    try {
      await adminAPI.approveDriver(id, action, rej)
      toast.success(`Driver ${action.toLowerCase()}`)
      setModal(null); setReason('')
      load(status, page)
    } catch { toast.error('Action failed') }
  }

  return (
    <div className="page fade-in">
      <div className="page-title-row">
        <h2>Manage Drivers</h2>
      </div>

      {/* Filter tabs */}
      <div className="filter-tabs" style={{ marginBottom: 20 }}>
        {STATUSES.map(s => (
          <button key={s} className={`filter-tab ${status === s ? 'active' : ''}`}
            onClick={() => { setStatus(s); setPage(0) }}>
            {s === 'PENDING' ? `⏳ ${s}` : s === 'APPROVED' ? `✅ ${s}` : s === 'REJECTED' ? `❌ ${s}` : s}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? <div className="page-loader"><div className="spinner" /></div> : (
          drivers.length === 0 ? (
            <div style={{ padding: 48, textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🚕</div>
              <h3>No drivers found</h3>
              <p style={{ color: 'var(--text-secondary)' }}>No drivers with status: {status}</p>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Driver</th><th>Vehicle</th><th>Category</th>
                  <th>License</th><th>Rating</th><th>Rides</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map(d => (
                  <tr key={d.id}>
                    <td>
                      <div>
                        <div style={{ fontWeight: 600 }}>{d.user?.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.user?.email}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.user?.phone}</div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{d.vehicleNumber}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.vehicleColor} {d.vehicleMake} {d.vehicleModel} ({d.vehicleYear})</div>
                    </td>
                    <td><span className="badge badge-gray">{d.vehicleCategory}</span></td>
                    <td style={{ fontSize: 13 }}>{d.licenseNumber || '—'}</td>
                    <td>{d.avgRating > 0 ? `⭐ ${parseFloat(d.avgRating).toFixed(1)}` : '—'}</td>
                    <td style={{ fontWeight: 600 }}>{d.totalRides}</td>
                    <td>
                      <span className={`badge ${
                        d.approvalStatus === 'APPROVED' ? 'badge-success' :
                        d.approvalStatus === 'PENDING' ? 'badge-warning' :
                        d.approvalStatus === 'REJECTED' ? 'badge-danger' : 'badge-gray'
                      }`}>{d.approvalStatus}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {d.approvalStatus === 'PENDING' && (
                          <>
                            <button className="btn btn-success btn-sm" onClick={() => approve(d.id, 'APPROVED')}>
                              <CheckCircle size={13} /> Approve
                            </button>
                            <button className="btn btn-danger btn-sm" onClick={() => setModal({ driverId: d.id, action: 'REJECTED' })}>
                              <XCircle size={13} /> Reject
                            </button>
                          </>
                        )}
                        {d.approvalStatus === 'APPROVED' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => approve(d.id, 'SUSPENDED', 'Suspended by admin')}>
                            Suspend
                          </button>
                        )}
                        {(d.approvalStatus === 'SUSPENDED' || d.approvalStatus === 'REJECTED') && (
                          <button className="btn btn-success btn-sm" onClick={() => approve(d.id, 'APPROVED')}>
                            Reinstate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
        {total > 1 && (
          <div className="card-footer">
            <div className="pagination">
              <button className="btn btn-secondary btn-sm" onClick={() => load(status, page - 1)} disabled={page === 0}>← Prev</button>
              <span className="page-info">Page {page + 1} of {total}</span>
              <button className="btn btn-secondary btn-sm" onClick={() => load(status, page + 1)} disabled={page >= total - 1}>Next →</button>
            </div>
          </div>
        )}
      </div>

      {/* Rejection Modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: 420, padding: 28 }}>
            <h3 style={{ marginBottom: 16 }}>Reject Driver Application</h3>
            <div className="form-group">
              <label className="form-label">Rejection Reason</label>
              <textarea className="form-control" rows={3} placeholder="e.g. Documents unclear, License expired…"
                value={reason} onChange={e => setReason(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => { setModal(null); setReason('') }}>Cancel</button>
              <button className="btn btn-danger" onClick={() => approve(modal.driverId, 'REJECTED', reason)}>
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
