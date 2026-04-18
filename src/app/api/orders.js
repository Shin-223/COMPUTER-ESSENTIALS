import { API_BASE_URL, IS_MOCK_MODE } from '../config'
import { httpJson } from '../http'
import { dbRead, dbUpdate, ensureDb } from '../mock/store'
import { getSessionHeaders } from '../../auth/session'

export async function placeOrder({ userId, items, totals }) {
  if (!IS_MOCK_MODE) {
    return httpJson(`${API_BASE_URL}/api/orders`, {
      method: 'POST',
      headers: getSessionHeaders(),
      body: JSON.stringify({ userId, items, totals }),
    })
  }

  ensureDb()

  const id = crypto.randomUUID?.() || String(Math.random())
  const now = new Date().toISOString()

  dbUpdate((db) => {
    db.orders.unshift({
      id,
      user_id: userId,
      status: 'placed',
      subtotal_cents: totals.subtotal,
      shipping_cents: totals.shipping,
      tax_cents: totals.tax,
      total_cents: totals.total,
      created_at: now,
      updated_at: now,
    })

    for (const it of items) {
      db.order_items.push({
        id: crypto.randomUUID?.() || String(Math.random()),
        order_id: id,
        product_id: it.productId,
        name_snapshot: it.name,
        price_cents_snapshot: it.priceCents,
        qty: it.qty,
        created_at: now,
      })
    }

    return db
  })

  return { id }
}

export async function listMyOrders(userId) {
  if (!IS_MOCK_MODE) {
    return httpJson(`${API_BASE_URL}/api/orders/me`, { headers: getSessionHeaders() })
  }

  ensureDb()
  const db = dbRead()
  const orders = db.orders.filter((o) => o.user_id === userId)

  return orders.map((o) => ({
    ...o,
    order_items: db.order_items.filter((it) => it.order_id === o.id),
  }))
}

export async function listAllOrders() {
  if (!IS_MOCK_MODE) {
    return httpJson(`${API_BASE_URL}/api/orders`, { headers: getSessionHeaders() })
  }

  ensureDb()
  const db = dbRead()
  return db.orders.map((o) => ({
    ...o,
    order_items: db.order_items.filter((it) => it.order_id === o.id),
  }))
}

export async function updateOrderStatus(id, status) {
  if (!IS_MOCK_MODE) {
    return httpJson(`${API_BASE_URL}/api/orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: getSessionHeaders(),
      body: JSON.stringify({ status }),
    })
  }

  const now = new Date().toISOString()
  dbUpdate((db) => {
    const idx = db.orders.findIndex((o) => o.id === id)
    if (idx >= 0) db.orders[idx] = { ...db.orders[idx], status, updated_at: now }
    return db
  })
}
