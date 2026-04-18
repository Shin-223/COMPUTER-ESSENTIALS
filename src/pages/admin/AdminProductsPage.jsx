import { useEffect, useMemo, useState } from 'react'
import { listProducts, upsertProduct, deleteProduct } from '../../app/api/products'
import { listCategories } from '../../app/api/categories'

function parseTags(v) {
  const raw = (v || '').trim()
  if (!raw) return []
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({
    id: '',
    sku: '',
    name: '',
    priceCents: 0,
    rating: 0,
    blurb: '',
    tags: '',
    categoryId: '',
    imageUrl: '',
  })

  const resetForm = () => {
    setEditing(null)
    setForm({ id: '', sku: '', name: '', priceCents: 0, rating: 0, blurb: '', tags: '', categoryId: '', imageUrl: '' })
  }

  const load = async () => {
    setBusy(true)
    setError(null)
    try {
      const [cats, prods] = await Promise.all([listCategories(), listProducts()])
      setCategories(cats ?? [])
      setProducts(prods ?? [])
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const categoryNameById = useMemo(() => {
    return new Map((categories ?? []).map((c) => [c.id, c.name]))
  }, [categories])

  const onEdit = (p) => {
    setEditing(p.id)
    setForm({
      id: p.id,
      sku: p.sku ?? '',
      name: p.name ?? '',
      priceCents: p.priceCents ?? 0,
      rating: Number(p.rating ?? 0),
      blurb: p.blurb ?? '',
      tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
      categoryId: p.categoryId ?? '',
      imageUrl: p.imageUrl ?? '',
    })
  }

  const onDelete = async (id) => {
    if (!confirm('Delete this product?')) return
    setBusy(true)
    setError(null)
    try {
      await deleteProduct(id)
      await load()
      resetForm()
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)

    try {
      await upsertProduct({
        id: editing || undefined,
        sku: form.sku || undefined,
        name: form.name,
        priceCents: Number(form.priceCents) || 0,
        rating: Number(form.rating) || 0,
        blurb: form.blurb,
        tags: parseTags(form.tags),
        categoryId: form.categoryId || null,
        imageUrl: form.imageUrl,
      })

      await load()
      resetForm()
    } catch (e2) {
      setError(e2)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <h2 className="h2">Products</h2>
      <div className="muted">Create, edit, and delete products.</div>

      {error ? <div className="muted" style={{ marginTop: 10 }}>{String(error.message || error)}</div> : null}

      <div className="checkoutGrid" style={{ marginTop: 14, gridTemplateColumns: '1fr 1fr' }}>
        <section className="panel">
          <div className="row" style={{ marginBottom: 10 }}>
            <div className="emptyTitle">{editing ? 'Edit product' : 'New product'}</div>
            {editing ? (
              <button className="btn ghost" type="button" onClick={resetForm}>
                Cancel
              </button>
            ) : null}
          </div>

          <form className="form" onSubmit={onSubmit}>
            <label className="label">
              SKU (optional)
              <input className="input" value={form.sku} onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))} />
            </label>

            <label className="label">
              Name
              <input className="input" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </label>

            <div className="fieldRow">
              <label className="label">
                Price (cents)
                <input
                  className="input"
                  type="number"
                  min={0}
                  required
                  value={form.priceCents}
                  onChange={(e) => setForm((f) => ({ ...f, priceCents: e.target.value }))}
                />
              </label>
              <label className="label">
                Rating
                <input
                  className="input"
                  type="number"
                  min={0}
                  max={5}
                  step={0.1}
                  value={form.rating}
                  onChange={(e) => setForm((f) => ({ ...f, rating: e.target.value }))}
                />
              </label>
            </div>

            <label className="label">
              Category
              <select
                className="select"
                value={form.categoryId}
                onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
              >
                <option value="">Uncategorized</option>
                {(categories ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="label">
              Blurb
              <input className="input" value={form.blurb} onChange={(e) => setForm((f) => ({ ...f, blurb: e.target.value }))} />
            </label>

            <label className="label">
              Tags (comma separated)
              <input className="input" value={form.tags} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))} />
            </label>

            <label className="label">
              Image URL (optional)
              <input className="input" value={form.imageUrl} onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))} />
            </label>

            <button className="btn primary" type="submit" disabled={busy}>
              {busy ? 'Saving…' : editing ? 'Save product' : 'Create product'}
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="row" style={{ marginBottom: 10 }}>
            <div className="emptyTitle">All products</div>
            <button className="btn ghost" type="button" onClick={load} disabled={busy}>
              Refresh
            </button>
          </div>

          {products.length === 0 && !busy ? <div className="muted">No products yet.</div> : null}

          <div style={{ display: 'grid', gap: 10 }}>
            {products.map((p) => (
              <div key={p.id} className="cartItem" style={{ gridTemplateColumns: '1fr auto' }}>
                <div>
                  <div className="cartItemName">{p.name}</div>
                  <div className="muted">
                    {p.sku ? `SKU: ${p.sku} • ` : ''}
                    {categoryNameById.get(p.categoryId) || p.category || 'Uncategorized'} • {p.priceCents} cents
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn ghost" type="button" onClick={() => onEdit(p)}>
                    Edit
                  </button>
                  <button className="btn" type="button" onClick={() => onDelete(p.id)}>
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
