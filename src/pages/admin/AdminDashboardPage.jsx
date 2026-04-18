import { useEffect, useState } from 'react'
import { listProducts } from '../../app/api/products'
import { listCategories } from '../../app/api/categories'
import { listAllOrders } from '../../app/api/orders'
import { listUsers } from '../../app/api/users'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ products: 0, categories: 0, orders: 0, users: 0 })
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true

    async function run() {
      try {
        setError(null)
        const [p, c, o, u] = await Promise.all([listProducts(), listCategories(), listAllOrders(), listUsers()])
        if (!mounted) return
        setStats({
          products: p?.length ?? 0,
          categories: c?.length ?? 0,
          orders: o?.length ?? 0,
          users: u?.length ?? 0,
        })
      } catch (e) {
        if (!mounted) return
        setError(e)
      }
    }

    run()

    return () => {
      mounted = false
    }
  }, [])

  return (
    <div>
      <h2 className="h2">Dashboard</h2>
      <div className="muted">Quick overview.</div>

      {error ? <div className="muted" style={{ marginTop: 10 }}>{String(error.message || error)}</div> : null}

      <div className="grid" style={{ marginTop: 14, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        <div className="card"><div className="cardName">Products</div><div className="cardPrice">{stats.products}</div></div>
        <div className="card"><div className="cardName">Categories</div><div className="cardPrice">{stats.categories}</div></div>
        <div className="card"><div className="cardName">Orders</div><div className="cardPrice">{stats.orders}</div></div>
        <div className="card"><div className="cardName">Users</div><div className="cardPrice">{stats.users}</div></div>
      </div>

      <div className="panel" style={{ marginTop: 14, borderStyle: 'dashed' }}>
        <div className="emptyTitle">MySQL-ready</div>
        <div className="muted">
          The UI currently runs in mock/local mode. Later, set <code>VITE_API_BASE_URL</code> to your backend and the app
          will switch to real MySQL data.
        </div>
      </div>
    </div>
  )
}
