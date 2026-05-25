import { useState, useEffect, useRef } from 'react'
import { corridorApi } from '../../api/corridorApi'

const STATUS_COLOR = {
  PENDING:           '#9e9e9e',
  IN_PROGRESS:       '#e65100',
  ROUTE_READY:       '#2e7d32',
  PARTIALLY_BLOCKED: '#f57c00',
  BLOCKED:           '#c62828',
  COMPLETED:         '#1565c0',
  CANCELLED:         '#bdbdbd',
}

const STATUS_BG = {
  PENDING:           '#f5f5f5',
  IN_PROGRESS:       '#fff8e1',
  ROUTE_READY:       '#e8f5e9',
  PARTIALLY_BLOCKED: '#fff3e0',
  BLOCKED:           '#ffebee',
  COMPLETED:         '#e3f2fd',
  CANCELLED:         '#fafafa',
}

export default function DispatcherPage() {
  const [corridors, setCors]  = useState([])
  const [selected, setSelected] = useState(null)
  const [detail, setDetail]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab]         = useState('active')
  const pollRef = useRef(null)

  useEffect(() => {
    fetch()
    const id = setInterval(fetch, 15000)
    return () => { clearInterval(id); clearInterval(pollRef.current) }
  }, [tab])

  useEffect(() => {
    clearInterval(pollRef.current)
    if (selected) {
      fetchDetail(selected)
      pollRef.current = setInterval(() => fetchDetail(selected), 8000)
    }
    return () => clearInterval(pollRef.current)
  }, [selected])

  const fetch = async () => {
    try {
      const res = tab === 'active'
        ? await corridorApi.getActive()
        : await corridorApi.getAll()
      const list = res.data?.data || []
      setCors(list)
      if (!selected && list.length > 0) setSelected(list[0].id)
    } catch {} finally { setLoading(false) }
  }

  const fetchDetail = async (id) => {
    try {
      const res = await corridorApi.getById(id)
      setDetail(res.data?.data)
    } catch {}
  }

  return (
    <div className="page" style={{ maxWidth: '1100px' }}>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 className="page-title">📡 Live Corridor Monitor</h1>
            <p className="page-subtitle">Real-time view of all ambulance corridors</p>
          </div>
          <div className="live-badge" style={{ fontSize: '13px', padding: '6px 12px' }}>
            <span className="live-dot" />
            LIVE — refreshes every 15s
          </div>
        </div>
      </div>

      <div className="tabs">
        {[['active','🔴 Active Corridors'], ['all','📋 All Corridors']].map(([key, label]) => (
          <button key={key} className={`tab-btn${tab === key ? ' active' : ''}`} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '20px', alignItems: 'start' }}>
        {/* Corridor list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {loading ? <div className="loading-screen">Loading...</div>
            : corridors.length === 0 ? (
              <div className="empty-state card" style={{ padding: '32px' }}>
                <div className="empty-icon">🗺️</div>
                <div className="empty-title">{tab === 'active' ? 'No active corridors' : 'No corridors yet'}</div>
              </div>
            ) : corridors.map(c => (
              <div key={c.id} onClick={() => setSelected(c.id)} style={{
                padding: '12px', borderRadius: '8px', cursor: 'pointer',
                border: `2px solid ${selected === c.id ? 'var(--primary)' : 'var(--border)'}`,
                background: selected === c.id ? 'var(--primary-light)' : STATUS_BG[c.status] || 'white',
                transition: 'all 0.15s',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <strong style={{ fontSize: '13px' }}>#{c.id} → {c.hospitalName || 'Hospital'}</strong>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: STATUS_COLOR[c.status] }}>
                    {c.status}
                  </span>
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                  {c.emergencyType && <span>{c.emergencyType} • </span>}
                  📏 {c.distanceKm}km •
                  Score: <strong style={{ color: c.clearanceScore >= 65 ? 'var(--success)' : 'var(--warning)' }}>
                    {c.clearanceScore}/100
                  </strong>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  🚦 {c.totalCheckpoints} checkpoints • {new Date(c.createdAt).toLocaleTimeString()}
                </div>
              </div>
            ))}
        </div>

        {/* Detail panel */}
        <div>
          {!selected ? (
            <div className="card" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '40px', marginBottom: '10px' }}>🗺️</div>
              Select a corridor to see details
            </div>
          ) : !detail ? (
            <div className="card loading-screen">Loading...</div>
          ) : (
            <div className="card">
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontWeight: 800, fontSize: '16px', color: 'var(--primary-dark)' }}>
                    Corridor #{detail.corridorId} — {detail.hospitalName}
                  </h3>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '3px' }}>
                    Driver: {detail.driverName} •
                    {detail.emergencyType && ` ${detail.emergencyType} • `}
                    {detail.distanceKm}km
                  </div>
                </div>
                <span style={{ padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: 800,
                  background: STATUS_BG[detail.status], color: STATUS_COLOR[detail.status] }}>
                  {detail.status}
                </span>
              </div>

              {/* Score bar */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Clearance Score</span>
                  <span style={{ fontWeight: 800, color: detail.clearanceScore >= 65 ? 'var(--success)' : 'var(--warning)' }}>
                    {detail.clearanceScore}/100
                  </span>
                </div>
                <div style={{ height: '8px', background: 'var(--bg)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: '4px', transition: 'width 0.5s',
                    width: `${detail.clearanceScore}%`,
                    background: detail.clearanceScore >= 65 ? 'var(--success)'
                      : detail.clearanceScore >= 40 ? 'var(--warning)' : 'var(--danger)'
                  }} />
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '8px', marginBottom: '16px' }}>
                {[
                  ['✅', 'Cleared',  detail.clearedCount,  '#2e7d32'],
                  ['🔄', 'Clearing', detail.clearingCount, '#e65100'],
                  ['🔴', 'Blocked',  detail.blockedCount,  '#c62828'],
                  ['⏳', 'Pending',  detail.pendingCount,  '#757575'],
                ].map(([icon, label, val, color]) => (
                  <div key={label} style={{ textAlign: 'center', padding: '10px', background: 'var(--bg)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '18px', fontWeight: 900, color }}>{val}</div>
                    <div style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>{icon} {label}</div>
                  </div>
                ))}
              </div>

              {/* Recommendation */}
              <div style={{ marginBottom: '16px', padding: '12px', borderRadius: '8px',
                background: 'var(--bg)', fontSize: '13px' }}>
                <strong>💡 Recommendation:</strong>{' '}
                <span style={{ color: detail.recommendation === 'GO' ? 'var(--success)'
                  : detail.recommendation === 'FIND_ALTERNATIVE' ? 'var(--danger)' : 'var(--warning)' }}>
                  {detail.recommendation}
                </span>
                {' — '}{detail.recommendationDetail}
              </div>

              {/* Checkpoints table */}
              <h4 style={{ fontWeight: 700, marginBottom: '10px', fontSize: '13px' }}>
                🗺️ Checkpoints ({detail.totalCheckpoints})
              </h4>
              <div style={{ overflowX: 'auto' }}>
                <table className="table" style={{ fontSize: '12px' }}>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Officer</th>
                      <th>Badge</th>
                      <th>Status</th>
                      <th>Note</th>
                      <th>Dist</th>
                      <th>Responded</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(detail.checkpoints || []).map((cp, i) => (
                      <tr key={cp.id}>
                        <td style={{ fontWeight: 700 }}>{i + 1}</td>
                        <td>{cp.officerName || `#${cp.officerId}`}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{cp.officerBadge || '—'}</td>
                        <td>
                          <span style={{ fontWeight: 700, color:
                            cp.result === 'CLEARED'  ? '#2e7d32'
                            : cp.result === 'CLEARING' ? '#e65100'
                            : cp.result === 'BLOCKED'  ? '#c62828'
                            : '#9e9e9e' }}>
                            {cp.result}
                          </span>
                        </td>
                        <td style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {cp.officerNote || '—'}
                        </td>
                        <td>{cp.distanceFromIncidentKm}km</td>
                        <td style={{ color: 'var(--text-muted)' }}>
                          {cp.respondedAt ? new Date(cp.respondedAt).toLocaleTimeString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ marginTop: '12px', fontSize: '11px', color: 'var(--text-muted)', textAlign: 'right' }}>
                Auto-refreshes every 8s • Last updated: {detail.updatedAt ? new Date(detail.updatedAt).toLocaleTimeString() : '—'}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
