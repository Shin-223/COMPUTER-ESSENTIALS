import { useEffect, useState } from 'react'
import { listCategories, upsertCategory, deleteCategory } from '../../app/api/categories'

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const load = async () => {
    setBusy(true)
    setError(null)
    try {
      const data = await listCategories()
      setCategories(data ?? [])
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const reset = () => {
    setName('')
    setEditing(null)
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await upsertCategory({ id: editing || undefined, name })
      await load()
      reset()
    } catch (e2) {
      setError(e2)
    } finally {
      setBusy(false)
    }
  }

  const onEdit = (c) => {
    setEditing(c.id)
    setName(c.name)
  }

  const onDelete = async (id) => {
    if (!confirm('Delete this category?')) return
    setBusy(true)
    setError(null)
    try {
      await deleteCategory(id)
      await load()
      reset()
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <h2 className="h2">Categories</h2>
      <div className="muted">Manage product categories.</div>

      {error ? <div className="muted" style={{ marginTop: 10 }}>{String(error.message || error)}</div> : null}

      <div className="checkoutGrid" style={{ marginTop: 14, gridTemplateColumns: '1fr 1fr' }}>
        <section className="panel">
          <div className="row" style={{ marginBottom: 10 }}>
            <div className="emptyTitle">{editing ? 'Edit category' : 'New category'}</div>
            {editing ? (
              <button className="btn ghost" type="button" onClick={reset}>
                Cancel
              </button>
            ) : null}
          </div>

          <form className="form" onSubmit={onSubmit}>
            <label className="label">
              Name
              <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
            </label>

            <button className="btn primary" type="submit" disabled={busy}>
              {busy ? 'Saving…' : editing ? 'Save category' : 'Create category'}
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="row" style={{ marginBottom: 10 }}>
            <div className="emptyTitle">All categories</div>
            <button className="btn ghost" type="button" onClick={load} disabled={busy}>
              Refresh
            </button>
          </div>

          {categories.length === 0 && !busy ? <div className="muted">No categories yet.</div> : null}

          <div style={{ display: 'grid', gap: 10 }}>
            {categories.map((c) => (
              <div key={c.id} className="cartItem" style={{ gridTemplateColumns: '1fr auto' }}>
                <div>
                  <div className="cartItemName">{c.name}</div>
                  <div className="muted">{c.id}</div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn ghost" type="button" onClick={() => onEdit(c)}>
                    Edit
                  </button>
                  <button className="btn" type="button" onClick={() => onDelete(c.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
