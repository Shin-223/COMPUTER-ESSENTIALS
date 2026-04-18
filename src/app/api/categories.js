import { API_BASE_URL, IS_MOCK_MODE } from '../config'
import { httpJson } from '../http'
import { dbRead, dbUpdate, ensureDb } from '../mock/store'
import { getSessionHeaders } from '../../auth/session'

export async function listCategories() {
  if (!IS_MOCK_MODE) {
    return httpJson(`${API_BASE_URL}/api/categories`, { headers: getSessionHeaders() })
  }

  ensureDb()
  const db = dbRead()
  return db.categories
}

export async function upsertCategory(category) {
  if (!IS_MOCK_MODE) {
    return httpJson(`${API_BASE_URL}/api/categories`, {
      method: 'POST',
      headers: getSessionHeaders(),
      body: JSON.stringify(category),
    })
  }

  const now = new Date().toISOString()
  dbUpdate((db) => {
    const id = category.id || crypto.randomUUID?.() || String(Math.random())
    const idx = db.categories.findIndex((c) => c.id === id)
    const row = {
      id,
      name: category.name,
      created_at: idx >= 0 ? db.categories[idx].created_at : now,
      updated_at: now,
    }
    if (idx >= 0) db.categories[idx] = row
    else db.categories.push(row)
    db.categories.sort((a, b) => a.name.localeCompare(b.name))
    return db
  })
}

export async function deleteCategory(id) {
  if (!IS_MOCK_MODE) {
    return httpJson(`${API_BASE_URL}/api/categories/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getSessionHeaders(),
    })
  }

  dbUpdate((db) => {
    const removed = db.categories.find((c) => c.id === id)
    db.categories = db.categories.filter((c) => c.id !== id)
    if (removed) {
      db.products = db.products.map((p) => (p.category === removed.name ? { ...p, category: 'Uncategorized' } : p))
    }
    return db
  })
}
