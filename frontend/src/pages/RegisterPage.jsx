import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Phone, Lock, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './AuthPages.css'

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async e => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await register(form)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const set = field => e => setForm(f => ({ ...f, [field]: e.target.value }))

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-content">
          <div className="auth-logo">🚕</div>
          <h1>Join TaxiGo</h1>
          <p>Create your free account today</p>
          <div className="auth-features">
            {['🎁 ₹50 off first ride', '🔒 Secure & private', '📱 Easy to use', '🇮🇳 Made for India'].map(f => (
              <div key={f} className="auth-feature">{f}</div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-form-area">
        <div className="auth-card">
          <div className="auth-header">
            <h2>Create Account</h2>
            <p>Start booking rides in seconds</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {[
              { field: 'name', label: 'Full Name', icon: User, type: 'text', placeholder: 'Rahul Sharma' },
              { field: 'email', label: 'Email Address', icon: Mail, type: 'email', placeholder: 'rahul@example.com' },
              { field: 'phone', label: 'Mobile Number', icon: Phone, type: 'tel', placeholder: '9876543210' },
            ].map(({ field, label, icon: Icon, type, placeholder }) => (
              <div key={field} className="form-group">
                <label className="form-label">{label}</label>
                <div className="input-icon-wrap">
                  <Icon size={16} className="input-icon" />
                  <input type={type} className="form-control has-icon" placeholder={placeholder}
                    value={form[field]} onChange={set(field)} required />
                </div>
              </div>
            ))}

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-icon-wrap">
                <Lock size={16} className="input-icon" />
                <input type={showPwd ? 'text' : 'password'} className="form-control has-icon has-icon-right"
                  placeholder="Min 8 chars with uppercase & digit"
                  value={form.password} onChange={set('password')} required />
                <button type="button" className="input-icon-right" onClick={() => setShowPwd(v => !v)}>
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
              {loading ? <><span className="spinner spinner-sm" /> Creating account…</> : 'Create Free Account'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
