import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Sidebar, { MobileTopBar } from './components/layout/Sidebar'

import Login          from './pages/auth/Login'
import Register       from './pages/auth/Register'
import Dashboard      from './pages/dashboard/Dashboard'
import CorridorPage   from './pages/corridor/CorridorPage'
import OfficerPage    from './pages/officer/OfficerPage'
import DispatcherPage from './pages/dispatcher/DispatcherPage'
import NotificationsPage from './pages/notifications/NotificationsPage'
import ProfilePage    from './pages/profile/ProfilePage'

function AppLayout() {
  const { user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  if (!user) return null

  return (
    <div className="app-layout">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <MobileTopBar onMenuClick={() => setMobileOpen(true)} />
      <main className="main-content">
        <Routes>
          <Route path="/dashboard"   element={<Dashboard />} />
          <Route path="/corridor/new" element={
            <ProtectedRoute roles={['AMBULANCE_DRIVER']}><CorridorPage /></ProtectedRoute>
          } />
          <Route path="/corridor/my" element={
            <ProtectedRoute roles={['AMBULANCE_DRIVER']}><CorridorPage /></ProtectedRoute>
          } />
          <Route path="/officer/checkpoints" element={
            <ProtectedRoute roles={['TRAFFIC_POLICE']}><OfficerPage /></ProtectedRoute>
          } />
          <Route path="/dispatcher"  element={
            <ProtectedRoute roles={['DISPATCHER', 'ADMIN']}><DispatcherPage /></ProtectedRoute>
          } />
          <Route path="/admin"       element={
            <ProtectedRoute roles={['ADMIN']}><DispatcherPage /></ProtectedRoute>
          } />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile"     element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/*" element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          } />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
