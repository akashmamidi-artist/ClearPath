import { useState, useEffect, useRef } from 'react'
import { corridorApi } from '../../api/corridorApi'
import { useAuth } from '../../context/AuthContext'

const REC_CONFIG = {
  GO:               { icon: '🟢', label: 'GO — Route is Clear!',          color: '#2e7d32', bg: '#e8f5e9', border: '#a5d6a7' },
  WAIT:             { icon: '🟡', label: 'WAIT — Clearing in Progress',   color: '#e65100', bg: '#fff8e1', border: '#ffcc80' },
  FIND_ALTERNATIVE: { icon: '🔴', label: 'FIND ALTERNATIVE — Blocked',   color: '#c62828', bg: '#ffebee', border: '#ef9a9a' },
  NO_OFFICERS:      { icon: '⚪', label: 'No Officers on Route',          color: '#757575', bg: '#f5f5f5', border: '#e0e0e0' },
}

const CP_CONFIG = {
  CLEARED:       { label: '✅ Cleared',     color: '#2e7d32', bg: '#e8f5e9' },
  CLEARING:      { label: '🔄 Clearing',   color: '#e65100', bg: '#fff8e1' },
  BLOCKED:       { label: '🔴 Blocked',    color: '#c62828', bg: '#ffebee' },
  PENDING:       { label: '⏳ Pending',    color: '#757575', bg: '#f5f5f5' },
  NOT_REACHABLE: { label: '❓ No Response', color: '#9e9e9e', bg: '#fafafa' },
}

export default function CorridorPage() {
  const { user } = useAuth()
  const [tab, setTab]         = useState('my')
  const [corridors, setCors]  = useState([])
  const [selected, setSelected] = useState(null)
  const [status, setStatus]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState('')
  const [location, setLocation] = useState(null)
  const [form, setForm] = useState({
    patientCondition: '', patientAge: '', emergencyType: 'GENERAL',
    incidentAddress: '', incidentCity: '',
    hospitalName: '', hospitalAddress: '',
    hospitalLatitude: '', hospitalLongitude: '',
  })
  const pollRef = useRef(null)

  const EMERGENCY_TYPES = ['GENERAL', 'CARDIAC', 'TRAUMA', 'STROKE', 'RESPIRATORY', 'OBSTETRIC', 'PEDIATRIC', 'BURNS']

  useEffect(() => {
    fetchMy()
    getLocation()
    return () => clearInterval(pollRef.current)
  }, [])

  useEffect(() => {
    clearInterval(pollRef.current)
    if (selected) {
      fetchStatus(selected)
      pollRef.current = setInterval(() => fetchStatus(selected), 8000)
    }
    return () => clearInterval(pollRef.current)
  }, [selected])

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
        () => {}
      )
    }
  }

  const fetchMy = async () => {
    try {
      const res = await corridorApi.getMy()
      const list = res.data?.data || []
      setCors(list)
      const active = list.find(c => ['PENDING','IN_PROGRESS','ROUTE_READY','PARTIALLY_BLOCKED'].includes(c.status))
      if (active && !selected) setSelected(active.id)
    } catch {} finally { setLoading(false) }
  }

  const fetchStatus = async (id) => {
    try {
      const res = await corridorApi.getStatus(id)
      setStatus(res.data?.data)
    } catch {}
  }

  const handleCreate = async e => {
    e.preventDefault()
    if (!location) { setError('GPS location is required. Please allow location access.'); return }
    if (!form.hospitalLatitude || !form.hospitalLongitude) { setError('Hospital coordinates are required.'); return }
    setError(''); setSuccess(''); setCreating(true)
    try {
      const res = await corridorApi.create({
        ...form,
        incidentLatitude:  location.lat,
        incidentLongitude: location.lon,
        hospitalLatitude:  parseFloat(form.hospitalLatitude),
        hospitalLongitude: parseFloat(form.hospitalLongitude),
      })
      const newCorridor = res.data?.data
      setSuccess(`✅ Corridor created! ${newCorridor?.totalCheckpoints ?? 0} officers notified. Monitoring live...`)
      setSelected(newCorridor?.id)
      setTab('my')
      fetchMy()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create corridor request')
    } finally { setCreating(false) }
  }

  const handleComplete = async (id) => {
    if (!confirm('Mark this corridor as complete? (Ambulance has arrived at hospital)')) return
    try {
      await corridorApi.complete(id)
      fetchMy(); setStatus(null); setSelected(null)
    } catch (err) { alert(err.response?.data?.message || 'Failed') }
  }

  const statusColor = s => ({
    PENDING: '#757575', IN_PROGRESS: '#e65100', ROUTE_READY: '#2e7d32',
    PARTIALLY_BLOCKED: '#f57c00', BLOCKED: '#c62828',
    COMPLETED: '#1565c0', CANCELLED: '#9e9e9e',
  }[s] || '#757575')

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">🚑 Ambulance Corridor Clearance</h1>
        <p className="page-subtitle">
          Create a corridor request — traffic police along your route are notified automatically
        </p>
      </div>

      {success && <div className="alert alert-success" style={{ marginBottom: '16px' }}>{success}</div>}

      <div className="tabs">
        {[['my', '📋 My Corridors'], ['new', '🚨 New Corridor']].map(([key, label]) => (
          <button key={key} className={`tab-btn${tab === key ? ' active' : ''}`} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>

      {/* ── My Corridors ── */}
      {tab === 'my' && (
        <div className="grid-2" style={{ alignItems: 'start', gap: '20px' }}>
          {/* List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {loading ? <div className="loading-screen">Loading...</div>
              : corridors.length === 0 ? (
                <div className="empty-state card">
                  <div className="empty-icon">🚑</div>
                  <div className="empty-title">No corridors yet</div>
                  <p>Create a new corridor request to get route clearance.</p>
                </div>
              ) : corridors.map(c => (
                <div key={c.id} onClick={() => setSelected(c.id)} style={{
                  padding: '14px', borderRadius: '8px', cursor: 'pointer',
                  border: `2px solid ${selected === c.id ? 'var(--primary)' : 'var(--border)'}`,
                  background: selected === c.id ? 'var(--primary-light)' : 'white',
                  transition: 'all 0.15s',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                    <strong style={{ fontSize: '14px' }}>→ {c.hospitalName || 'Hospital'}</strong>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: statusColor(c.status) }}>{c.status}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {c.emergencyType && <span>🏥 {c.emergencyType} • </span>}
                    📏 {c.distanceKm}km •
                    🚦 {c.totalCheckpoints} checkpoints •
                    Score: <strong style={{ color: c.clearanceScore >= 65 ? 'var(--success)' : 'var(--warning)' }}>
                      {c.clearanceScore}/100
                    </strong>
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' }}>
                    {new Date(c.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
          </div>

          {/* Live status */}
          <div>
            {!selected ? (
              <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>🗺️</div>
                Select a corridor to see live status
              </div>
            ) : !status ? (
              <div className="card loading-screen">Loading status...</div>
            ) : (
              <div className="card">
                {/* Recommendation */}
                {(() => {
                  const cfg = REC_CONFIG[status.recommendation] || REC_CONFIG.NO_OFFICERS
                  return (
                    <div style={{ padding: '18px', borderRadius: '10px', background: cfg.bg,
                      border: `1px solid ${cfg.border}`, marginBottom: '18px', textAlign: 'center' }}>
                      <div style={{ fontSize: '36px', marginBottom: '6px' }}>{cfg.icon}</div>
                      <div style={{ fontSize: '18px', fontWeight: 900, color: cfg.color }}>{cfg.label}</div>
                      <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '6px', lineHeight: '1.5' }}>
                        {status.recommendationDetail}
                      </div>
                      {status.estimatedClearTimeMinutes > 0 && (
                        <div style={{ marginTop: '8px', fontSize: '12px', fontWeight: 700, color: cfg.color }}>
                          ⏱️ ETA to clear: ~{status.estimatedClearTimeMinutes} min
                        </div>
                      )}
                    </div>
                  )
                })()}

                {/* Score & stats */}
                <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '16px',
                  padding: '14px', background: 'var(--bg)', borderRadius: '8px' }}>
                  {[
                    ['Score', `${status.clearanceScore}/100`, status.clearanceScore >= 65 ? 'var(--success)' : 'var(--warning)'],
                    ['✅ Cleared', status.clearedCount, '#2e7d32'],
                    ['🔄 Clearing', status.clearingCount, '#e65100'],
                    ['🔴 Blocked', status.blockedCount, '#c62828'],
                  ].map(([label, val, color]) => (
                    <div key={label} style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '20px', fontWeight: 900, color }}>{val}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{label}</div>
                    </div>
                  ))}
                </div>

                {/* Checkpoints */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <h4 style={{ fontWeight: 700, color: 'var(--primary-dark)', fontSize: '13px' }}>
                    🗺️ Route Checkpoints ({status.totalCheckpoints})
                  </h4>
                  <span className="live-badge">
                    <span className="live-dot" />
                    LIVE
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
                  {(status.checkpoints || []).map((cp, i) => {
                    const cfg = CP_CONFIG[cp.result] || CP_CONFIG.PENDING
                    return (
                      <div key={cp.id} style={{ display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '10px 12px', background: cfg.bg, borderRadius: '8px',
                        border: `1px solid ${cfg.color}25` }}>
                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: cfg.color,
                          color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '11px', fontWeight: 900, flexShrink: 0 }}>
                          {i + 1}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text)' }}>
                            {cp.officerName || `Officer #${cp.officerId}`}
                            {cp.officerBadge && <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 400 }}> · {cp.officerBadge}</span>}
                          </div>
                          {cp.officerNote && (
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                              "{cp.officerNote}"
                            </div>
                          )}
                          {cp.clearingEtaMinutes && (
                            <div style={{ fontSize: '11px', color: '#e65100', fontWeight: 600 }}>
                              ⏱️ ETA: {cp.clearingEtaMinutes} min
                            </div>
                          )}
                          <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>
                            {cp.distanceFromIncidentKm}km from incident
                          </div>
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: cfg.color, flexShrink: 0 }}>
                          {cfg.label}
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '12px' }}>
                  Auto-refreshes every 8 seconds
                </div>

                {(['IN_PROGRESS','ROUTE_READY','PENDING','PARTIALLY_BLOCKED'].includes(status.status)) && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-success" onClick={() => handleComplete(selected)} style={{ flex: 1 }}>
                      ✅ Arrived at Hospital
                    </button>
                    <button className="btn btn-outline btn-sm" onClick={() => fetchStatus(selected)}>🔄</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── New Corridor ── */}
      {tab === 'new' && (
        <div style={{ maxWidth: '580px' }}>
          <div className="card">
            <h3 style={{ fontWeight: 800, marginBottom: '20px', color: 'var(--primary-dark)', fontSize: '16px' }}>
              🆘 New Corridor Clearance Request
            </h3>

            {/* GPS status */}
            <div style={{ padding: '12px 14px', borderRadius: '8px', marginBottom: '18px',
              background: location ? 'var(--success-light)' : '#fff8e1',
              border: `1px solid ${location ? '#a5d6a7' : '#ffcc80'}`,
              fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              {location
                ? <><span>📍</span><span style={{ color: 'var(--success)' }}>
                    <strong>GPS active:</strong> {location.lat.toFixed(5)}, {location.lon.toFixed(5)}
                  </span></>
                : <><span>⚠️</span><span style={{ color: '#e65100' }}>
                    <strong>Enable GPS</strong> for accurate route planning.
                    <button onClick={getLocation} style={{ marginLeft: '8px', fontSize: '12px', color: 'var(--primary)',
                      background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
                      Retry
                    </button>
                  </span></>}
            </div>

            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Patient info */}
              <div style={{ padding: '14px', background: 'var(--bg)', borderRadius: '8px',
                borderLeft: '3px solid var(--danger)' }}>
                <div style={{ fontWeight: 700, fontSize: '12px', color: 'var(--text-muted)',
                  textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>
                  Patient Information
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Emergency Type</label>
                    <select className="form-select" value={form.emergencyType}
                      onChange={e => setForm(p => ({ ...p, emergencyType: e.target.value }))}>
                      {EMERGENCY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Patient Age</label>
                    <input className="form-input" placeholder="e.g. 45" value={form.patientAge}
                      onChange={e => setForm(p => ({ ...p, patientAge: e.target.value }))} />
                  </div>
                </div>
                <div className="form-group" style={{ marginTop: '10px' }}>
                  <label className="form-label">Patient Condition</label>
                  <input className="form-input" placeholder="e.g. Chest pain, unconscious, severe trauma"
                    value={form.patientCondition}
                    onChange={e => setForm(p => ({ ...p, patientCondition: e.target.value }))} />
                </div>
              </div>

              {/* Incident location */}
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">📍 Incident Address / Landmark</label>
                  <input className="form-input" placeholder="e.g. Near City Mall, MG Road"
                    value={form.incidentAddress}
                    onChange={e => setForm(p => ({ ...p, incidentAddress: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input className="form-input" placeholder="e.g. Mumbai"
                    value={form.incidentCity}
                    onChange={e => setForm(p => ({ ...p, incidentCity: e.target.value }))} />
                </div>
              </div>

              {/* Hospital */}
              <div style={{ padding: '14px', background: 'var(--bg)', borderRadius: '8px',
                borderLeft: '3px solid var(--primary)' }}>
                <div style={{ fontWeight: 700, fontSize: '12px', color: 'var(--text-muted)',
                  textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>
                  Destination Hospital
                </div>
                <div className="form-group" style={{ marginBottom: '10px' }}>
                  <label className="form-label">Hospital Name *</label>
                  <input className="form-input" placeholder="e.g. AIIMS, City General Hospital" required
                    value={form.hospitalName}
                    onChange={e => setForm(p => ({ ...p, hospitalName: e.target.value }))} />
                </div>
                <div className="form-group" style={{ marginBottom: '10px' }}>
                  <label className="form-label">Hospital Address</label>
                  <input className="form-input" placeholder="Full address"
                    value={form.hospitalAddress}
                    onChange={e => setForm(p => ({ ...p, hospitalAddress: e.target.value }))} />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Latitude *</label>
                    <input className="form-input" type="number" step="any" placeholder="e.g. 28.5672"
                      value={form.hospitalLatitude} required
                      onChange={e => setForm(p => ({ ...p, hospitalLatitude: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Longitude *</label>
                    <input className="form-input" type="number" step="any" placeholder="e.g. 77.2100"
                      value={form.hospitalLongitude} required
                      onChange={e => setForm(p => ({ ...p, hospitalLongitude: e.target.value }))} />
                  </div>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px' }}>
                  💡 You can find hospital coordinates from Google Maps (right-click → copy coordinates)
                </div>
              </div>

              {error && <div className="alert alert-error">{error}</div>}

              <button className="btn-corridor" type="submit" disabled={creating || !location}>
                {creating ? '📡 Notifying Traffic Police...' : '🚨 REQUEST CORRIDOR CLEARANCE'}
              </button>
              <p style={{ fontSize: '11.5px', color: 'var(--text-muted)', textAlign: 'center' }}>
                Traffic police officers on this route will be notified immediately.
                You'll see their responses in real-time.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
