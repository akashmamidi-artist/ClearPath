import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../api/authApi'

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [location, setLocation] = useState({
    latitude: user?.latitude ?? '',
    longitude: user?.longitude ?? '',
    currentCity: user?.currentCity ?? '',
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError]   = useState('')
  const [detecting, setDetecting] = useState(false)

  const detectLocation = () => {
    if (!navigator.geolocation) { setError('Geolocation not supported'); return }
    setDetecting(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLocation(p => ({ ...p, latitude: pos.coords.latitude.toFixed(6), longitude: pos.coords.longitude.toFixed(6) }))
        setDetecting(false)
      },
      () => { setError('Could not detect location'); setDetecting(false) }
    )
  }

  const handleSave = async () => {
    if (!location.latitude || !location.longitude) { setError('Coordinates are required'); return }
    setError(''); setSuccess(''); setLoading(true)
    try {
      const res = await authApi.updateLocation({
        latitude:    parseFloat(location.latitude),
        longitude:   parseFloat(location.longitude),
        currentCity: location.currentCity || undefined,
      })
      updateUser(res.data?.data || {})
      setSuccess('✅ Location updated! The system will now assign you to nearby corridors.')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update location')
    } finally { setLoading(false) }
  }

  const roleDescriptions = {
    AMBULANCE_DRIVER: '🚨 Ambulance Driver — creates corridor clearance requests',
    TRAFFIC_POLICE:   '🚔 Traffic Officer — clears intersections on ambulance routes',
    DISPATCHER:       '📡 Emergency Dispatcher — monitors all active corridors',
    REPORTER:         '👤 Reporter — reports road incidents',
    ADMIN:            '🛡️ System Administrator',
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">👤 My Profile</h1>
        <p className="page-subtitle">Manage your account and location settings</p>
      </div>

      {/* Profile card */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '22px', fontWeight: 900, color: 'white', flexShrink: 0 }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontWeight: 800, fontSize: '18px' }}>{user?.name}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{user?.email}</p>
            {user?.phone && <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>📱 {user.phone}</p>}
          </div>
        </div>

        <div style={{ padding: '12px 14px', background: 'var(--primary-light)', borderRadius: '8px',
          fontSize: '13px', color: 'var(--primary-dark)', fontWeight: 600 }}>
          {roleDescriptions[user?.role] || user?.role}
          {user?.badgeNumber && (
            <span style={{ marginLeft: '10px', color: 'var(--text-muted)', fontWeight: 400 }}>
              Badge: {user.badgeNumber}
            </span>
          )}
        </div>
      </div>

      {/* Location update — especially important for officers */}
      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: '4px', fontSize: '16px' }}>📍 My Location</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px' }}>
          {user?.role === 'TRAFFIC_POLICE'
            ? 'Your location is used to assign you to nearby ambulance corridors. Keep it accurate!'
            : 'Your location helps with accurate route planning.'}
        </p>

        {success && <div className="alert alert-success" style={{ marginBottom: '12px' }}>{success}</div>}
        {error   && <div className="alert alert-error"   style={{ marginBottom: '12px' }}>{error}</div>}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <button className="btn btn-outline" onClick={detectLocation} disabled={detecting}
            style={{ alignSelf: 'flex-start' }}>
            {detecting ? '🔍 Detecting...' : '📡 Auto-detect my location'}
          </button>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Latitude</label>
              <input className="form-input" type="number" step="any" placeholder="e.g. 28.6139"
                value={location.latitude}
                onChange={e => setLocation(p => ({ ...p, latitude: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Longitude</label>
              <input className="form-input" type="number" step="any" placeholder="e.g. 77.2090"
                value={location.longitude}
                onChange={e => setLocation(p => ({ ...p, longitude: e.target.value }))} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">City / Area</label>
            <input className="form-input" placeholder="e.g. New Delhi, Connaught Place"
              value={location.currentCity}
              onChange={e => setLocation(p => ({ ...p, currentCity: e.target.value }))} />
          </div>

          {user?.latitude && user?.longitude && (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', padding: '8px 10px',
              background: 'var(--bg)', borderRadius: '6px' }}>
              📍 Current: {user.latitude.toFixed(5)}, {user.longitude.toFixed(5)}
              {user.currentCity && ` — ${user.currentCity}`}
            </div>
          )}

          <button className="btn btn-primary" onClick={handleSave} disabled={loading}
            style={{ alignSelf: 'flex-start', padding: '10px 24px' }}>
            {loading ? 'Saving...' : '💾 Save Location'}
          </button>
        </div>
      </div>
    </div>
  )
}
