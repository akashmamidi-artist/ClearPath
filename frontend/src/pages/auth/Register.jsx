import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Route } from 'lucide-react'

const ROLES = [
  { value: 'AMBULANCE_DRIVER', label: '🚨 Ambulance Driver',   desc: 'Request green corridors, track clearance in real-time' },
  { value: 'TRAFFIC_POLICE',   label: '🚔 Traffic Officer',    desc: 'Receive clearance alerts, update intersection status' },
  { value: 'DISPATCHER',       label: '📡 Emergency Dispatcher', desc: 'Monitor all active corridors and coordinate response' },
  { value: 'REPORTER',         label: '👤 Reporter / Public',  desc: 'Report road incidents and track nearby ambulances' },
]

export default function Register() {
  const { register } = useAuth()
  const navigate     = useNavigate()
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    role: 'AMBULANCE_DRIVER', badgeNumber: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await register(form)
      navigate('/login', { state: { registered: true } })
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0d1b2a 0%, #1565c0 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '520px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: '#1565c0',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
            <Route size={28} color="white" />
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 900, color: 'white' }}>Join ClearPath</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>Help save lives — every second counts</p>
        </div>

        <div className="card" style={{ padding: '28px' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" name="name" placeholder="Your full name"
                value={form.name} onChange={handleChange} required />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" name="email" placeholder="you@email.com"
                  value={form.email} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" name="phone" placeholder="+91 XXXXXXXXXX"
                  value={form.phone} onChange={handleChange} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" name="password" placeholder="Minimum 6 characters"
                value={form.password} onChange={handleChange} required />
            </div>

            {(form.role === 'TRAFFIC_POLICE') && (
              <div className="form-group">
                <label className="form-label">Badge / Officer ID</label>
                <input className="form-input" name="badgeNumber" placeholder="e.g. TP-2024-001"
                  value={form.badgeNumber} onChange={handleChange} />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">I am joining as</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {ROLES.map(r => (
                  <label key={r.value} style={{
                    display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px',
                    border: `2px solid ${form.role === r.value ? 'var(--primary)' : 'var(--border)'}`,
                    borderRadius: '8px', cursor: 'pointer',
                    background: form.role === r.value ? 'var(--primary-light)' : 'white',
                    transition: 'all 0.15s'
                  }}>
                    <input type="radio" name="role" value={r.value}
                      checked={form.role === r.value} onChange={handleChange} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '14px' }}>{r.label}</div>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{r.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <button className="btn btn-primary" type="submit" disabled={loading}
              style={{ width: '100%', padding: '12px' }}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px', color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
