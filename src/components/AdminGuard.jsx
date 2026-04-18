import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'

export default function AdminGuard() {
  const { loading, user, profile, loginWithGoogle } = useAuth()

  if (loading) return <div className="panel">Loading…</div>

  if (!user) {
    return (
      <div className="panel">
        <div className="emptyTitle">Admin login required</div>
        <div className="muted">Use demo login for now.</div>
        <div style={{ marginTop: 10 }}>
          <button className="btn primary" onClick={loginWithGoogle}>
            Login
          </button>
        </div>
      </div>
    )
  }

  if (profile?.role !== 'admin') {
    return <Navigate to="/products" replace />
  }

  return <Outlet />
}
