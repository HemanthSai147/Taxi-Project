import { useState, useEffect } from 'react'
import { notificationAPI } from '../services/api'
import { Bell, CheckCheck } from 'lucide-react'
import toast from 'react-hot-toast'

const TYPE_ICON = { BOOKING: '🚕', PAYMENT: '💳', PROMO: '🎁', SYSTEM: '⚙️', RIDE_UPDATE: '📍' }

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    notificationAPI.list(0).then(r => setNotifs(r.data.data?.content || [])).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const markAll = async () => {
    await notificationAPI.markAllRead()
    setNotifs(n => n.map(x => ({ ...x, read: true })))
    toast.success('All marked as read')
  }

  return (
    <div className="page fade-in" style={{ maxWidth: 680 }}>
      <div className="page-title-row">
        <h2>Notifications</h2>
        <button className="btn btn-secondary btn-sm" onClick={markAll}><CheckCheck size={14} /> Mark all read</button>
      </div>

      {loading ? <div className="page-loader"><div className="spinner" /></div>
      : notifs.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-icon">🔔</div>
          <h3>No notifications</h3>
          <p>You're all caught up!</p>
        </div>
      ) : (
        <div className="card">
          {notifs.map((n, i) => (
            <div key={n.id} style={{
              display: 'flex', gap: 14, padding: '16px 20px',
              borderBottom: i < notifs.length - 1 ? '1px solid var(--border)' : 'none',
              background: n.isRead ? 'transparent' : 'rgba(255,107,0,.04)',
            }}>
              <div style={{ fontSize: 26, flexShrink: 0 }}>{TYPE_ICON[n.type] || '🔔'}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{ fontWeight: n.isRead ? 500 : 700 }}>{n.title}</div>
                  {!n.isRead && <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', flexShrink: 0, marginTop: 6 }} />}
                </div>
                <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', margin: '4px 0' }}>{n.message}</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  {new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
