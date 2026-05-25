import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Route } from 'lucide-react'

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const location  = useLocation()
  const [form, setForm]     = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')
  const registered = location.state?.registered

  const handleSubmit = async e => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const user = await login(form)
      // Route to role-appropriate page
      if (user.role === 'AMBULANCE_DRIVER') navigate('/corridor/my')
      else if (user.role === 'TRAFFIC_POLICE') navigate('/officer/checkpoints')
      else if (user.role === 'DISPATCHER' || user.role === 'ADMIN') navigate('/dispatcher')
      else navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0d1b2a 0%, #1565c0 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: '#1565c0',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: '12px', boxShadow: '0 8px 24px rgba(21,101,192,0.4)' }}>
            <Route size={32} color="white" />
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 900, color: 'white', letterSpacing: '-0.5px' }}>ClearPath</h1>
          <p style={{ color: 'rgba(255,255,255,0.55)', marginTop: '4px', fontSize: '14px' }}>
            Ambulance Corridor Clearance System
          </p>
        </div>

        <div className="card" style={{ padding: '28px' }}>
          {registered && (
            <div className="alert alert-success" style={{ marginBottom: '16px' }}>
              ✅ Account created! Sign in to get started.
            </div>
          )}
          <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px' }}>Sign In</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="••••••••"
                value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <button className="btn btn-primary" type="submit" disabled={loading}
              style={{ width: '100%', padding: '11px' }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: '18px', fontSize: '13px', color: 'var(--text-muted)' }}>
            New to ClearPath?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
