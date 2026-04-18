import { useEffect, useState } from 'react'
import { listUsers, updateUserRole } from '../../app/api/users'

export default function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const load = async () => {
    setBusy(true)
    setError(null)
    try {
      const data = await listUsers()
      setUsers(data ?? [])
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const setRole = async (id, role) => {
    setBusy(true)
    setError(null)
    try {
      await updateUserRole(id, role)
      await load()
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <h2 className="h2">Users</h2>
      <div className="muted">Manage users (mock now, MySQL later).</div>

      {error ? <div className="muted" style={{ marginTop: 10 }}>{String(error.message || error)}</div> : null}

      <div className="row" style={{ marginTop: 14 }}>
        <div className="muted">{users.length} users</div>
        <button className="btn ghost" type="button" onClick={load} disabled={busy}>
          Refresh
        </button>
      </div>

      <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
        {users.map((u) => (
          <div key={u.id} className="cartItem" style={{ gridTemplateColumns: '1fr auto' }}>
            <div>
              <div className="cartItemName">{u.full_name || u.email || u.id}</div>
              <div className="muted">{u.email || 'No email'} • Provider: {u.provider || '—'}</div>
              <div className="muted">{u.id}</div>
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <select className="select" value={u.role} onChange={(e) => setRole(u.id, e.target.value)} disabled={busy}>
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </div>
          </div>
        ))}

        {users.length === 0 && !busy ? <div className="muted">No users.</div> : null}
      </div>
    </div>
  )
}
