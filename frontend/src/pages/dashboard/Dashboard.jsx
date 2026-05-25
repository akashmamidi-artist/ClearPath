import { useAuth } from '../../context/AuthContext'
import { Link } from 'react-router-dom'
import { Route, TrafficCone, Radio, UserCircle, Bell, MapPin, ArrowRight } from 'lucide-react'

const ROLE_CARDS = {
  AMBULANCE_DRIVER: {
    greeting: '🚑 Ready to roll?',
    desc: 'When you need a clear corridor to the hospital, create a request — traffic police along the route will be notified instantly.',
    actions: [
      { to: '/corridor/new', label: '🚨 Request Corridor Clearance', color: 'var(--danger)', bg: 'var(--danger-light)', primary: true },
      { to: '/corridor/my',  label: '📋 My Active Corridors',        color: 'var(--primary)', bg: 'var(--primary-light)', primary: false },
    ],
    tips: [
      '🌍 Make sure GPS is enabled for accurate routing',
      '⚡ Checkpoints are auto-assigned to the nearest officers',
      '📡 Status updates arrive in real-time — no need to refresh',
    ]
  },
  TRAFFIC_POLICE: {
    greeting: '🚔 Officer on duty',
    desc: 'When an ambulance needs a green corridor, you\'ll get an instant alert. Your quick response saves lives.',
    actions: [
      { to: '/officer/checkpoints', label: '🚨 My Checkpoint Assignments', color: 'var(--danger)', bg: 'var(--danger-light)', primary: true },
      { to: '/profile',             label: '📍 Update My Location',         color: 'var(--info)',    bg: 'var(--info-light)',    primary: false },
    ],
    tips: [
      '📍 Keep your location updated so the system finds you',
      '⚡ Respond ASAP — the ambulance is watching in real-time',
      '💬 Add a note to the ambulance driver for clarity',
    ]
  },
  DISPATCHER: {
    greeting: '📡 Control room',
    desc: 'Monitor all active ambulance corridors in real-time. Coordinate between drivers and officers to ensure clear routes.',
    actions: [
      { to: '/dispatcher', label: '🗺️ Live Corridor Monitor', color: 'var(--primary)', bg: 'var(--primary-light)', primary: true },
    ],
    tips: [
      '🔴 Red score = immediate intervention needed',
      '🟡 Orange = officers are clearing, monitor progress',
      '🟢 Green = route is ready, ambulance is clear to go',
    ]
  },
  REPORTER: {
    greeting: '👋 Welcome',
    desc: 'You\'re connected to the ClearPath network. Report road incidents to help improve ambulance corridor routing.',
    actions: [
      { to: '/profile', label: '👤 My Profile', color: 'var(--primary)', bg: 'var(--primary-light)', primary: false },
    ],
    tips: [
      '🌐 ClearPath connects ambulances with traffic police',
      '🚑 Every second counts in a medical emergency',
    ]
  },
  ADMIN: {
    greeting: '🛡️ Admin Dashboard',
    desc: 'Full system oversight — monitor all corridors, manage users, and ensure the platform is running smoothly.',
    actions: [
      { to: '/dispatcher', label: '🗺️ Live Monitor',   color: 'var(--primary)', bg: 'var(--primary-light)', primary: true },
      { to: '/admin',      label: '⚙️ Admin Panel',   color: 'var(--warning)', bg: 'var(--warning-light)', primary: false },
    ],
    tips: []
  }
}

export default function Dashboard() {
  const { user } = useAuth()
  const role = user?.role || 'REPORTER'
  const config = ROLE_CARDS[role] || ROLE_CARDS.REPORTER

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">{config.greeting}</h1>
        <p className="page-subtitle">Welcome back, <strong>{user?.name}</strong></p>
      </div>

      {/* Role description */}
      <div className="card" style={{ marginBottom: '20px', background: 'var(--primary-light)', border: '1px solid #90caf9' }}>
        <p style={{ color: 'var(--primary-dark)', fontSize: '14px', lineHeight: '1.6' }}>{config.desc}</p>
      </div>

      {/* Quick actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
        {config.actions.map(a => (
          <Link key={a.to} to={a.to} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: a.primary ? '18px 20px' : '14px 20px',
            borderRadius: 'var(--radius)', textDecoration: 'none',
            background: a.bg, border: `1px solid ${a.color}40`,
            color: a.color, fontWeight: 700,
            fontSize: a.primary ? '16px' : '14px',
            boxShadow: a.primary ? 'var(--shadow-md)' : 'var(--shadow)',
            transition: 'transform 0.15s',
          }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.01)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
            <span>{a.label}</span>
            <ArrowRight size={18} />
          </Link>
        ))}
      </div>

      {/* Tips */}
      {config.tips.length > 0 && (
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: '12px', fontSize: '14px', color: 'var(--text-muted)' }}>
            💡 How ClearPath works for you
          </h3>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: '4px' }}>
            {config.tips.map((t, i) => (
              <li key={i} style={{ fontSize: '13.5px', listStyle: 'none', padding: '8px 12px',
                background: 'var(--bg)', borderRadius: 'var(--radius-sm)' }}>
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Emergency numbers */}
      <div className="card" style={{ marginTop: '20px' }}>
        <h3 style={{ fontWeight: 700, marginBottom: '12px', fontSize: '14px', color: 'var(--text-muted)' }}>
          📞 Emergency Numbers
        </h3>
        <div className="grid-3" style={{ gap: '10px' }}>
          {[
            { num: '102', label: 'Ambulance', color: 'var(--danger)' },
            { num: '100', label: 'Police',    color: 'var(--primary)' },
            { num: '101', label: 'Fire',      color: 'var(--warning)' },
          ].map(e => (
            <a key={e.num} href={`tel:${e.num}`} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '14px',
              background: 'var(--bg)', borderRadius: 'var(--radius-sm)', textDecoration: 'none',
              border: '1px solid var(--border)',
            }}>
              <span style={{ fontSize: '24px', fontWeight: 900, color: e.color }}>{e.num}</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>{e.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
