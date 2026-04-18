import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthProvider.jsx'
import { updateMyProfile } from '../app/api/users'

export default function ProfilePage() {
  const { user, loading, profile, loginWithGoogle } = useAuth()
  const [fullName, setFullName] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)

  useEffect(() => {
    setFullName(profile?.full_name ?? '')
  }, [profile])

  const onSave = async (e) => {
    e.preventDefault()
    if (!user) return

    try {
      setStatus('saving')
      setError(null)
      await updateMyProfile({ full_name: fullName })
      setStatus('saved')
      setTimeout(() => setStatus('idle'), 900)
    } catch (e2) {
      setError(e2)
      setStatus('idle')
    }
  }

  if (loading) return <div className="panel">Loading…</div>

  if (!user) {
    return (
      <div className="panel">
        <div className="emptyTitle">Sign in to edit your profile</div>
        <div className="muted">Google OAuth will be connected once backend auth is enabled.</div>
        <div style={{ marginTop: 10 }}>
          <button className="btn primary" onClick={loginWithGoogle}>
            Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="panel">
      <h2 className="h2">Profile</h2>
      <div className="muted">Signed in as {user.email}</div>

      <form className="form" onSubmit={onSave}>
        <label className="label">
          Full name
          <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </label>

        {error ? <div className="muted">{String(error.message || error)}</div> : null}

        <button className="btn primary" type="submit" disabled={status === 'saving'}>
          {status === 'saving' ? 'Saving…' : status === 'saved' ? 'Saved' : 'Save changes'}
        </button>
      </form>

      <div className="muted" style={{ marginTop: 10 }}>
        Works in local mock mode now; sends API request when backend mode is enabled.
      </div>
    </div>
  )
}
