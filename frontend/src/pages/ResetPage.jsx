import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { Lock, Eye, EyeOff } from 'lucide-react'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'
import './AuthPages.css'

export default function ResetPage() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async e => {
    e.preventDefault()
    if (password !== confirm) { toast.error('Passwords do not match'); return }
    setLoading(true)
    try {
      await authAPI.resetPassword(token, password)
      toast.success('Password reset successful!')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Reset failed. Link may have expired.')
    } finally { setLoading(false) }
  }

  if (!token) return (
    <div className="auth-form-area" style={{ minHeight: '100vh' }}>
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48 }}>❌</div>
        <h3>Invalid Reset Link</h3>
        <p style={{ color: 'var(--text-secondary)', margin: '12px 0 20px' }}>This link is invalid or expired.</p>
        <Link to="/forgot-password" className="btn btn-primary">Request new link</Link>
      </div>
    </div>
  )

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-content">
          <div className="auth-logo">🔑</div>
          <h1>New Password</h1>
          <p>Choose a strong password for your account.</p>
        </div>
      </div>
      <div className="auth-form-area">
        <div className="auth-card">
          <div className="auth-header"><h2>Set New Password</h2><p>Must be at least 8 characters with uppercase & digit</p></div>
          <form onSubmit={handleSubmit}>
            {[
              { label: 'New Password', val: password, set: setPassword },
              { label: 'Confirm Password', val: confirm, set: setConfirm },
            ].map(({ label, val, set }) => (
              <div className="form-group" key={label}>
                <label className="form-label">{label}</label>
                <div className="input-icon-wrap">
                  <Lock size={16} className="input-icon" />
                  <input type={showPwd ? 'text' : 'password'} className="form-control has-icon has-icon-right"
                    placeholder="••••••••" value={val} onChange={e => set(e.target.value)} required minLength={8} />
                  <button type="button" className="input-icon-right" onClick={() => setShowPwd(v => !v)}>
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            ))}
            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? <><span className="spinner spinner-sm" /> Resetting…</> : 'Reset Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
