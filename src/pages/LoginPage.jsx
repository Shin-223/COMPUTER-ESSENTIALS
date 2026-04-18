import { useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthProvider.jsx'

function AuthModal({ open, onClose }) {
  const { loginWithGoogle, loginWithEmail, signupWithEmail } = useAuth()
  const [tab, setTab] = useState('login')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [signupForm, setSignupForm] = useState({ fullName: '', email: '', password: '' })

  const title = useMemo(() => (tab === 'login' ? 'Login' : 'Create account'), [tab])

  if (!open) return null

  const onLoginSubmit = async (e) => {
    e.preventDefault()
    try {
      setBusy(true)
      setError('')
      await loginWithEmail(loginForm)
      window.location.href = '/products'
    } catch (err) {
      setError(String(err?.message || err))
    } finally {
      setBusy(false)
    }
  }

  const onSignupSubmit = async (e) => {
    e.preventDefault()
    try {
      setBusy(true)
      setError('')
      await signupWithEmail(signupForm)
      window.location.href = '/products'
    } catch (err) {
      setError(String(err?.message || err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="overlay" role="presentation" onMouseDown={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <div className="modalTitle">{title}</div>
          <button className="iconBtn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="modalBody">
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button className={tab === 'login' ? 'btn primary' : 'btn ghost'} onClick={() => setTab('login')}>
              Login
            </button>
            <button className={tab === 'signup' ? 'btn primary' : 'btn ghost'} onClick={() => setTab('signup')}>
              Sign up
            </button>
          </div>

          {tab === 'login' ? (
            <form className="form" onSubmit={onLoginSubmit}>
              <label className="label">
                Email
                <input
                  className="input"
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))}
                  required
                />
              </label>
              <label className="label">
                Password
                <input
                  className="input"
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
                  required
                />
              </label>
              <button className="btn primary" type="submit" disabled={busy}>
                {busy ? 'Logging in…' : 'Login with email'}
              </button>
              <button className="btn ghost" type="button" onClick={loginWithGoogle} disabled={busy}>
                Continue with Google
              </button>
            </form>
          ) : (
            <form className="form" onSubmit={onSignupSubmit}>
              <label className="label">
                Full name
                <input
                  className="input"
                  value={signupForm.fullName}
                  onChange={(e) => setSignupForm((f) => ({ ...f, fullName: e.target.value }))}
                  required
                />
              </label>
              <label className="label">
                Email
                <input
                  className="input"
                  type="email"
                  value={signupForm.email}
                  onChange={(e) => setSignupForm((f) => ({ ...f, email: e.target.value }))}
                  required
                />
              </label>
              <label className="label">
                Password
                <input
                  className="input"
                  type="password"
                  minLength={6}
                  value={signupForm.password}
                  onChange={(e) => setSignupForm((f) => ({ ...f, password: e.target.value }))}
                  required
                />
              </label>
              <button className="btn primary" type="submit" disabled={busy}>
                {busy ? 'Creating…' : 'Create account'}
              </button>
              <button className="btn ghost" type="button" onClick={loginWithGoogle} disabled={busy}>
                Sign up with Google
              </button>
            </form>
          )}

          {error ? <div className="muted" style={{ marginTop: 12 }}>{error}</div> : null}
          <div className="muted" style={{ marginTop: 12 }}>
            Tip (mock mode): demo accounts are `user@example.com` / `demo123` and `admin@example.com` / `demo123`.
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  const { user, loading } = useAuth()
  const [open, setOpen] = useState(true)

  if (loading) return <div className="panel">Loading…</div>

  if (user) {
    return (
      <div className="panel">
        <div className="emptyTitle">You’re already signed in</div>
        <div className="muted">Use the navigation to continue.</div>
      </div>
    )
  }

  return (
    <>
      <div className="panel">
        <div className="emptyTitle">Welcome</div>
        <div className="muted">Login or create an account to start shopping.</div>
        <div style={{ marginTop: 12 }}>
          <button className="btn primary" onClick={() => setOpen(true)}>
            Open auth popup
          </button>
        </div>
      </div>

      <AuthModal open={open} onClose={() => setOpen(false)} />
    </>
  )
}
