import { useState, useEffect } from 'react'
import { adminAPI } from '../../services/api'
import { Search, UserCheck, UserX, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminUsersPage() {
  const [users, setUsers]   = useState([])
  const [page, setPage]     = useState(0)
  const [total, setTotal]   = useState(0)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const load = (p = 0) => {
    setLoading(true)
    adminAPI.users(p).then(r => {
      setUsers(r.data.data?.content || [])
      setTotal(r.data.data?.totalPages || 0)
      setPage(p)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const toggle = async (id, active) => {
    try {
      await adminAPI.toggleUser(id)
      setUsers(u => u.map(x => x.id === id ? { ...x, isActive: !x.isActive } : x))
      toast.success(active ? 'User deactivated' : 'User activated')
    } catch { toast.error('Failed to update user') }
  }

  const filtered = search
    ? users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
    : users

  return (
    <div className="page fade-in">
      <div className="page-title-row">
        <h2>Manage Users</h2>
        <button className="btn btn-secondary btn-sm" onClick={() => load(page)}><RefreshCw size={14} /></button>
      </div>

      <div className="card">
        <div className="card-header" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input className="form-control" style={{ paddingLeft: 38 }} placeholder="Search by name or email…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <span className="badge badge-gray">{users.length} users</span>
        </div>

        {loading ? <div className="page-loader"><div className="spinner" /></div> : (
          <table className="table">
            <thead>
              <tr>
                <th>#</th><th>Name</th><th>Email</th><th>Phone</th>
                <th>Role</th><th>Wallet</th><th>Joined</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{u.id}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{u.email}</td>
                  <td style={{ fontSize: 13 }}>{u.phone}</td>
                  <td>
                    <span className={`badge ${u.role === 'ADMIN' ? 'badge-info' : u.role === 'DRIVER' ? 'badge-warning' : 'badge-gray'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600 }}>₹{parseFloat(u.walletBalance || 0).toFixed(0)}</td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {new Date(u.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                  </td>
                  <td>
                    <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`}
                      onClick={() => toggle(u.id, u.isActive)}
                    >
                      {u.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                    </button>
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
