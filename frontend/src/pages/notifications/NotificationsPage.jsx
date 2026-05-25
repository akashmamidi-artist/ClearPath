import { useState, useEffect } from 'react'
import { notificationApi } from '../../api/notificationApi'

const TYPE_CONFIG = {
  CORRIDOR_CLEARANCE: { color: 'var(--danger)',  bg: 'var(--danger-light)',  icon: '🚨' },
  ROUTE_UPDATE:       { color: 'var(--success)', bg: 'var(--success-light)', icon: '🚑' },
  SYSTEM:             { color: 'var(--info)',    bg: 'var(--info-light)',    icon: '📢' },
}

export default function NotificationsPage() {
  const [notifications, setNotifs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    try {
      const res = await notificationApi.getAll()
      setNotifs(res.data?.data || [])
    } catch {} finally { setLoading(false) }
  }

  const markRead = async (id) => {
    try {
      await notificationApi.markRead(id)
      setNotifs(n => n.map(x => x.id === id ? { ...x, read: true } : x))
    } catch {}
  }

  const markAllRead = async () => {
    try {
      await notificationApi.markAllRead()
      setNotifs(n => n.map(x => ({ ...x, read: true })))
    } catch {}
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">🔔 Notifications</h1>
            <p className="page-subtitle">
              {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button className="btn btn-outline btn-sm" onClick={markAllRead}>
              ✅ Mark all read
            </button>
          )}
        </div>
      </div>

      {loading ? <div className="loading-screen">Loading...</div>
        : notifications.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-icon">🔔</div>
            <div className="empty-title">No notifications yet</div>
            <p>You'll receive alerts about corridor assignments and route updates here.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {notifications.map(n => {
              const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.SYSTEM
              return (
                <div key={n.id} onClick={() => !n.read && markRead(n.id)} style={{
                  padding: '14px 16px', borderRadius: '8px',
                  background: n.read ? 'white' : cfg.bg,
                  border: `1px solid ${n.read ? 'var(--border)' : cfg.color + '40'}`,
                  borderLeft: `4px solid ${cfg.color}`,
                  cursor: n.read ? 'default' : 'pointer',
                  transition: 'all 0.15s',
                  opacity: n.read ? 0.75 : 1,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <strong style={{ fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>{cfg.icon}</span>
                      {n.title}
                    </strong>
                    <div style={{ display: 'flex', align: 'center', gap: '8px' }}>
                      {!n.read && (
                        <span style={{ width: '8px', height: '8px', background: cfg.color,
                          borderRadius: '50%', display: 'inline-block', flexShrink: 0, marginTop: '4px' }} />
                      )}
                      <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                        {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5', margin: 0 }}>
                    {n.message}
                  </p>
                </div>
              )
            })}
          </div>
        )}
    </div>
  )
}
