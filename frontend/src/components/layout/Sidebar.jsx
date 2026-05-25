import { NavLink, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { notificationApi } from '../../api/notificationApi'
import {
  Route, TrafficCone, Bell, UserCircle, LayoutDashboard,
  ShieldCheck, LogOut, Menu, Ambulance, Radio, Users, MapPin
} from 'lucide-react'

const NAV_BY_ROLE = {
  AMBULANCE_DRIVER: [
    { to: '/dashboard',         icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/corridor/new',      icon: Route,           label: 'Request Corridor' },
    { to: '/corridor/my',       icon: Ambulance,       label: 'My Corridors' },
  ],
  TRAFFIC_POLICE: [
    { to: '/dashboard',         icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/officer/checkpoints', icon: TrafficCone,   label: 'My Checkpoints' },
  ],
  DISPATCHER: [
    { to: '/dashboard',         icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/dispatcher',        icon: Radio,           label: 'Live Monitor' },
  ],
  REPORTER: [
    { to: '/dashboard',         icon: LayoutDashboard, label: 'Dashboard' },
  ],
  ADMIN: [
    { to: '/dashboard',         icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin',             icon: ShieldCheck,     label: 'Admin Panel' },
    { to: '/dispatcher',        icon: Radio,           label: 'Live Monitor' },
  ],
}

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth()
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    if (!user) return
    const fetchUnread = async () => {
      try {
        const res = await notificationApi.getUnreadCount()
        setUnread(res.data?.data?.count || 0)
      } catch {}
    }
    fetchUnread()
    const id = setInterval(fetchUnread, 20000)
    return () => clearInterval(id)
  }, [user])

  const role  = user?.role || 'REPORTER'
  const nav   = NAV_BY_ROLE[role] || NAV_BY_ROLE.REPORTER
  const initial = user?.name?.[0]?.toUpperCase() || 'U'

  const NavItem = ({ to, icon: Icon, label, badge }) => (
    <NavLink to={to}
      className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
      onClick={onClose}>
      <Icon size={17} className="sidebar-link-icon" />
      <span>{label}</span>
      {badge > 0 && <span className="sidebar-badge">{badge > 99 ? '99+' : badge}</span>}
    </NavLink>
  )

  return (
    <>
      {mobileOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar${mobileOpen ? ' open' : ''}`}>
        <Link to="/dashboard" className="sidebar-logo" onClick={onClose}>
          <div className="sidebar-logo-icon">
            <Route size={18} color="white" />
          </div>
          <span className="sidebar-logo-text">Clear<span>Path</span></span>
        </Link>

        <nav className="sidebar-nav">
          <span className="sidebar-section-title">Navigation</span>
          {nav.map(item => <NavItem key={item.to} {...item} />)}

          <span className="sidebar-section-title" style={{ marginTop: '8px' }}>Account</span>
          <NavLink to="/notifications"
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            onClick={onClose}>
            <Bell size={17} className="sidebar-link-icon" />
            <span>Notifications</span>
            {unread > 0 && <span className="sidebar-badge">{unread > 99 ? '99+' : unread}</span>}
          </NavLink>

          <NavLink to="/profile"
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            onClick={onClose}>
            <UserCircle size={17} className="sidebar-link-icon" />
            <span>Profile & Location</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <Link to="/profile" className="sidebar-user" onClick={onClose}>
            <div className="sidebar-avatar">{initial}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name || 'User'}</div>
              <div className="sidebar-user-role">{role?.replace(/_/g, ' ').toLowerCase()}</div>
            </div>
          </Link>
          <button className="sidebar-logout" onClick={logout}>
            <LogOut size={15} /><span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  )
}

export function MobileTopBar({ onMenuClick }) {
  return (
    <header className="topbar">
      <Link to="/dashboard" className="topbar-logo">
        <Route size={16} color="#5ba4f5" />
        Clear<span>Path</span>
      </Link>
      <button className="topbar-icon-btn" onClick={onMenuClick}>
        <Menu size={22} />
      </button>
    </header>
  )
}
