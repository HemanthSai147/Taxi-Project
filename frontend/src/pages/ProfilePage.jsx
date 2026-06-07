import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { userAPI } from '../services/api'
import { User, Phone, Mail, Camera, Moon, Sun, Globe } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', darkMode: user?.darkMode || false, language: user?.language || 'EN' })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const save = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await userAPI.updateProfile(form)
      updateUser(res.data.data)
      toast.success('Profile updated!')
    } catch { toast.error('Update failed') }
    finally { setSaving(false) }
  }

  const uploadAvatar = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await userAPI.uploadAvatar(file)
      updateUser(res.data.data)
      toast.success('Photo updated!')
    } catch { toast.error('Upload failed') }
    finally { setUploading(false) }
  }

  return (
    <div className="page fade-in" style={{ maxWidth: 640 }}>
      <h2 style={{ marginBottom: 24 }}>My Profile</h2>

      {/* Avatar */}
      <div className="card mb-4">
        <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ position: 'relative' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700, color: '#fff', overflow: 'hidden', border: '3px solid var(--border)' }}>
              {user?.profileImage ? <img src={user.profileImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user?.name?.[0]?.toUpperCase()}
            </div>
            <label style={{ position: 'absolute', bottom: -2, right: -2, background: 'var(--primary)', color: '#fff', width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '2px solid var(--card)' }}>
              {uploading ? <span className="spinner spinner-sm" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,.3)' }} /> : <Camera size={13} />}
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={uploadAvatar} />
            </label>
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 18 }}>{user?.name}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{user?.email}</div>
            <span className="badge badge-primary" style={{ marginTop: 6 }}>{user?.role}</span>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="card">
        <div className="card-header"><h4>Personal Information</h4></div>
        <div className="card-body">
          <form onSubmit={save}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input className="form-control" style={{ paddingLeft: 40 }} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input className="form-control" style={{ paddingLeft: 40 }} value={user?.email} disabled />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Mobile Number</label>
              <div style={{ position: 'relative' }}>
                <Phone size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input className="form-control" style={{ paddingLeft: 40 }} value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
            </div>

            {/* Preferences */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
              <div>
                <label className="form-label">Theme</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  {[{ val: false, label: 'Light', icon: Sun }, { val: true, label: 'Dark', icon: Moon }].map(({ val, label, icon: Icon }) => (
                    <button key={label} type="button" onClick={() => setForm(f => ({ ...f, darkMode: val }))}
                      className={`btn ${form.darkMode === val ? 'btn-primary' : 'btn-secondary'} btn-sm`} style={{ flex: 1 }}>
                      <Icon size={14} /> {label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="form-label">Language</label>
                <select className="form-control" value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))}>
                  <option value="EN">🇬🇧 English</option>
                  <option value="HI">🇮🇳 हिन्दी</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <><span className="spinner spinner-sm" /> Saving…</> : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
