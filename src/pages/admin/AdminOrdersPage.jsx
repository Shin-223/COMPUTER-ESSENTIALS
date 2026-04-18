import { useEffect, useState } from 'react'
import { listAllOrders, updateOrderStatus } from '../../app/api/orders'
import { formatMoney } from '../../app/format'

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const load = async () => {
    setBusy(true)
    setError(null)
    try {
      const data = await listAllOrders()
      setOrders(data ?? [])
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const onUpdateStatus = async (id, status) => {
    setBusy(true)
    setError(null)
    try {
      await updateOrderStatus(id, status)
      await load()
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <h2 className="h2">Orders</h2>
      <div className="muted">View and manage all orders.</div>

      {error ? <div className="muted" style={{ marginTop: 10 }}>{String(error.message || error)}</div> : null}

      <div className="row" style={{ marginTop: 14 }}>
        <div className="muted">{orders.length} orders</div>
        <button className="btn ghost" type="button" onClick={load} disabled={busy}>
          Refresh
        </button>
      </div>

      <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
        {orders.map((o) => (
          <div key={o.id} className="cartItem" style={{ gridTemplateColumns: '1fr' }}>
            <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
              <div>
                <div className="cartItemName">{formatMoney(o.total_cents)}</div>
                <div className="muted">{formatDate(o.created_at)}</div>
                <div className="muted">User: {o.user_id}</div>
              </div>

              <label className="label" style={{ minWidth: 200 }}>
                Status
                <select
                  className="select"
                  value={o.status}
                  onChange={(e) => onUpdateStatus(o.id, e.target.value)}
                  disabled={busy}
                >
                  <option value="placed">placed</option>
                  <option value="processing">processing</option>
                  <option value="shipped">shipped</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </label>
            </div>

            <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
              {(o.order_items ?? []).map((it) => (
                <div key={it.id} className="row">
                  <span className="muted">{it.name_snapshot} × {it.qty}</span>
                  <span>{formatMoney(it.price_cents_snapshot * it.qty)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}

        {orders.length === 0 && !busy ? <div className="muted">No orders.</div> : null}
      </div>
    </div>
  )
}
