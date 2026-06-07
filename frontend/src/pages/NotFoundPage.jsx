import { Link } from 'react-router-dom'
export default function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, background: 'var(--bg)', textAlign: 'center', padding: 24 }}>
      <div style={{ fontSize: 80 }}>🚕</div>
      <h1 style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--primary)' }}>404</h1>
      <h2>Page Not Found</h2>
      <p style={{ color: 'var(--text-secondary)', maxWidth: 340 }}>Looks like your destination doesn't exist. Let's take you back.</p>
      <Link to="/" className="btn btn-primary btn-lg">Go Home</Link>
    </div>
  )
}
