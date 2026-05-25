import { useState, useEffect } from 'react'
import { corridorApi } from '../../api/corridorApi'

const ACTIONS = [
  { result: 'CLEARING', label: '🔄 I\'m Clearing', color: '#e65100', bg: '#fff8e1', desc: 'Currently removing obstruction' },
  { result: 'CLEARED',  label: '✅ All Clear!',    color: '#2e7d32', bg: '#e8f5e9', desc: 'Intersection is clear to pass' },
  { result: 'BLOCKED',  label: '🔴 Cannot Clear',  color: '#c62828', bg: '#ffebee', desc: 'Obstruction cannot be removed' },
]

export default function OfficerPage() {
  const [checkpoints, setCheckpoints] = useState([])
  const [loading,   setLoading]       = useState(true)
  const [updating,  setUpdating]      = useState(null)   // corridorId being updated
  const [form,      setForm]          = useState({ result: '', officerNote: '', clearingEtaMinutes: '' })
  const [success,   setSuccess]       = useState('')
  const [error,     setError]         = useState('')

  useEffect(() => {
    fetchPending()
    const id = setInterval(fetchPending, 25000)
    return () => clearInterval(id)
  }, [])

  const fetchPending = async () => {
    try {
      const res = await corridorApi.getMyCheckpoints()
      setCheckpoints(res.data?.data || [])
    } catch {} finally { setLoading(false) }
  }

  const handleUpdate = async (corridorId) => {
    if (!form.result) { setError('Please select an action'); return }
    setError(''); setSuccess('')
    try {
      await corridorApi.updateCheckpoint(corridorId, {
        result: form.result,
        officerNote: form.officerNote || undefined,
        clearingEtaMinutes: form.clearingEtaMinutes ? parseInt(form.clearingEtaMinutes) : undefined,
      })
      setSuccess('✅ Status sent! The ambulance driver has been notified.')
      setUpdating(null)
      setForm({ result: '', officerNote: '', clearingEtaMinutes: '' })
      fetchPending()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update')
    }
  }

  const openUpdate = (corridorId) => {
    setUpdating(corridorId)
    setForm({ result: '', officerNote: '', clearingEtaMinutes: '' })
    setError('')
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">🚔 My Checkpoint Assignments</h1>
        <p className="page-subtitle">
          Ambulance corridors assigned to you. Respond immediately — every second matters.
        </p>
      </div>

      {success && <div className="alert alert-success" style={{ marginBottom: '16px' }}>{success}</div>}

      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '16px' }}>
        <button className="btn btn-outline btn-sm" onClick={fetchPending}>🔄 Refresh</button>
        <div className="alert alert-info" style={{ flex: 1, marginBottom: 0 }}>
          💡 Keep your <strong><a href="/profile" style={{ color: 'var(--info)' }}>profile location</a></strong> updated
          so the system assigns you to nearby corridors.
        </div>
      </div>

      {loading ? <div className="loading-screen">Loading assignments...</div>
        : checkpoints.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-icon">🚦</div>
            <div className="empty-title">No active assignments</div>
            <p>You'll receive an alert here when an ambulance needs your intersection cleared.</p>
            <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
              Make sure your location is set in Profile.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {checkpoints.map(cp => (
              <div key={cp.id} className="card" style={{
                borderLeft: '4px solid var(--danger)',
                background: updating === cp.corridorId ? 'white' : '#fff5f5',
              }}>
                {/* Alert header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '22px' }}>🚨</span>
                      <div>
                        <strong style={{ fontSize: '15px', color: 'var(--primary-dark)' }}>
                          AMBULANCE CORRIDOR — RESPOND NOW
                        </strong>
                      </div>
                    </div>
                    <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Corridor #{cp.corridorId} • Notified: {new Date(cp.notifiedAt).toLocaleTimeString()}
                    </div>
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 700, padding: '4px 10px',
                    borderRadius: '12px', background: '#fff8e1', color: '#e65100' }}>
                    {cp.result}
                  </span>
                </div>

                {/* Checkpoint position */}
                <div style={{ background: 'white', padding: '12px', borderRadius: '8px',
                  marginBottom: '14px', fontSize: '13px', border: '1px solid var(--border)' }}>
                  <div style={{ fontWeight: 700, marginBottom: '4px' }}>
                    📍 Checkpoint #{(cp.sequenceOrder ?? 0) + 1} on this corridor
                  </div>
                  <div style={{ color: 'var(--text-muted)' }}>
                    ~{cp.distanceFromIncidentKm}km from the incident
                    {cp.intersectionName && ` • ${cp.intersectionName}`}
                  </div>
                  {cp.waypointLatitude && (
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      🗺️ {cp.waypointLatitude?.toFixed(5)}, {cp.waypointLongitude?.toFixed(5)}
                    </div>
                  )}
                </div>

                {/* Action form or trigger button */}
                {updating === cp.corridorId ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {/* Action buttons */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
                      {ACTIONS.map(a => (
                        <button key={a.result} onClick={() => setForm(p => ({ ...p, result: a.result }))}
                          style={{
                            padding: '12px 6px', borderRadius: '8px', cursor: 'pointer',
                            border: `2px solid ${form.result === a.result ? a.color : 'var(--border)'}`,
                            background: form.result === a.result ? a.bg : 'white',
                            textAlign: 'center', transition: 'all 0.15s',
                          }}>
                          <div style={{ fontWeight: 700, fontSize: '13px', color: a.color }}>{a.label}</div>
                          <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontWeight: 400, marginTop: '2px' }}>
                            {a.desc}
                          </div>
                        </button>
                      ))}
                    </div>

                    {form.result === 'CLEARING' && (
                      <div className="form-group">
                        <label className="form-label">⏱️ ETA to clear (minutes)</label>
                        <input className="form-input" type="number" min="1" max="30" placeholder="e.g. 3"
                          value={form.clearingEtaMinutes}
                          onChange={e => setForm(p => ({ ...p, clearingEtaMinutes: e.target.value }))} />
                      </div>
                    )}

                    <div className="form-group">
                      <label className="form-label">💬 Message to ambulance driver (optional)</label>
                      <input className="form-input"
                        placeholder='e.g. "Heavy truck blocking — moving it now. Clear in 2 minutes."'
                        value={form.officerNote}
                        onChange={e => setForm(p => ({ ...p, officerNote: e.target.value }))} />
                    </div>

                    {error && <div className="alert alert-error">{error}</div>}

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-primary" onClick={() => handleUpdate(cp.corridorId)}
                        style={{ flex: 1, padding: '12px' }}>
                        📡 Send Update to Ambulance
                      </button>
                      <button className="btn btn-ghost" onClick={() => setUpdating(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button className="btn btn-danger" onClick={() => openUpdate(cp.corridorId)}
                    style={{ width: '100%', padding: '13px', fontSize: '15px', letterSpacing: '0.3px' }}>
                    🚨 UPDATE CHECKPOINT STATUS
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
    </div>
  )
}
