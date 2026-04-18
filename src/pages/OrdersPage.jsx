import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthProvider.jsx'
import { listMyOrders } from '../app/api/orders'
import { formatMoney } from '../app/format'

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export default function OrdersPage() {
  const { user, loading, loginWithGoogle } = useAuth()
  const [orders, setOrders] = useState([])
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let mounted = true

    async function run() {
      if (!user) {
        setOrders([])
        return
      }

      try {
        setBusy(true)
        setError(null)
        const data = await listMyOrders(user.id)
        if (!mounted) return
        setOrders(data ?? [])
      } catch (e) {
        if (!mounted) return
        setError(e)
      } finally {
        if (!mounted) return
        setBusy(false)
      }
    }

    run()

    return () => {
      mounted = false
    }
  }, [user])

  if (loading) return <div className="panel">Loading…</div>

  if (!user) {
    return (
      <div className="panel">
        <div className="emptyTitle">Sign in to view your orders</div>
        <div className="muted">Orders are tied to your account.</div>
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
      <h2 className="h2">Your orders</h2>
      {busy ? <div className="muted">Refreshing…</div> : null}
      {error ? <div className="muted">{String(error.message || error)}</div> : null}

      {orders.length === 0 && !busy ? <div className="muted">No orders yet.</div> : null}

      <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
        {orders.map((o) => (
          <div key={o.id} className="cartItem" style={{ gridTemplateColumns: '1fr' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <div>
                <div className="cartItemName">Order</div>
                <div className="muted">{formatDate(o.created_at)}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="cartItemName">{formatMoney(o.total_cents)}</div>
                <div className="muted">Status: {o.status}</div>
              </div>
            </div>

            <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
              {(o.order_items ?? []).map((it) => (
                <div key={it.id} className="row">
                  <span className="muted">
                    {it.name_snapshot} × {it.qty}
                  </span>
                  <span>{formatMoney(it.price_cents_snapshot * it.qty)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
