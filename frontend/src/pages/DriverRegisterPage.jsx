import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { driverAPI } from '../services/api'
import toast from 'react-hot-toast'
import './AuthPages.css'

const CATEGORIES = [
  { value: 'MINI', label: '🚗 Mini', desc: 'Maruti Alto, Wagon R, i10' },
  { value: 'SEDAN', label: '🚙 Sedan', desc: 'Swift Dzire, Honda Amaze, Xcent' },
  { value: 'SUV', label: '🚐 SUV', desc: 'Innova, Ertiga, Scorpio' },
]

export default function DriverRegisterPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '',
    licenseNumber: '', licenseExpiry: '', aadharNumber: '',
    vehicleNumber: '', vehicleMake: '', vehicleModel: '',
    vehicleYear: new Date().getFullYear(), vehicleColor: '', vehicleCategory: 'MINI',
  })

  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }))

  const submit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      await driverAPI.register(form)
      toast.success('Registration submitted! Await admin approval.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 20px' }}>
      <div style={{ width: '100%', maxWidth: 640 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>🚕</div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Drive with TaxiGo</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Earn on your schedule. Registration is free.</p>
        </div>

        <div className="card">
          <div className="card-body">
            <form onSubmit={submit}>
              <h4 style={{ marginBottom: 16, color: 'var(--primary)' }}>Personal Details</h4>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input className="form-control" placeholder="Rajesh Kumar" value={form.name} onChange={set('name')} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Mobile Number</label>
                  <input className="form-control" placeholder="9876543210" value={form.phone} onChange={set('phone')} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input className="form-control" type="email" placeholder="driver@example.com" value={form.email} onChange={set('email')} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input className="form-control" type="password" placeholder="Min 8 chars" value={form.password} onChange={set('password')} required minLength={8} />
                </div>
              </div>

              <h4 style={{ margin: '16px 0 16px', color: 'var(--primary)' }}>License & Documents</h4>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">License Number</label>
                  <input className="form-control" placeholder="MH1220110012345" value={form.licenseNumber} onChange={set('licenseNumber')} required />
                </div>
                <div className="form-group">
                  <label className="form-label">License Expiry</label>
                  <input className="form-control" type="date" value={form.licenseExpiry} onChange={set('licenseExpiry')} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Aadhaar Number</label>
                  <input className="form-control" placeholder="12-digit Aadhaar" value={form.aadharNumber} onChange={set('aadharNumber')} maxLength={12} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Vehicle Number</label>
                  <input className="form-control" placeholder="MH12AB1234" value={form.vehicleNumber} onChange={e => setForm(p => ({ ...p, vehicleNumber: e.target.value.toUpperCase() }))} required />
                </div>
              </div>

              <h4 style={{ margin: '16px 0 16px', color: 'var(--primary)' }}>Vehicle Details</h4>
              <div style={{ marginBottom: 16 }}>
                <label className="form-label">Vehicle Category</label>
                <div style={{ display: 'flex', gap: 12 }}>
                  {CATEGORIES.map(c => (
                    <div key={c.value} onClick={() => setForm(p => ({ ...p, vehicleCategory: c.value }))}
                      style={{ flex: 1, border: `2px solid ${form.vehicleCategory === c.value ? 'var(--primary)' : 'var(--border)'}`, borderRadius: 12, padding: '12px', cursor: 'pointer', background: form.vehicleCategory === c.value ? 'rgba(255,107,0,.06)' : 'transparent', transition: 'all .2s' }}>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{c.label}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{c.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid-2">
                {[
                  { f: 'vehicleMake', label: 'Make', placeholder: 'Maruti Suzuki' },
                  { f: 'vehicleModel', label: 'Model', placeholder: 'Swift Dzire' },
                  { f: 'vehicleYear', label: 'Year', placeholder: '2020', type: 'number' },
                  { f: 'vehicleColor', label: 'Color', placeholder: 'White' },
                ].map(({ f, label, placeholder, type }) => (
                  <div key={f} className="form-group">
                    <label className="form-label">{label}</label>
                    <input className="form-control" type={type || 'text'} placeholder={placeholder} value={form[f]} onChange={set(f)} required />
                  </div>
                ))}
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading} style={{ marginTop: 8 }}>
                {loading ? <><span className="spinner spinner-sm" /> Submitting…</> : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>
        <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-secondary)', fontSize: 14 }}>
          Already registered? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Login here</Link>
        </p>
      </div>
    </div>
  )
}
