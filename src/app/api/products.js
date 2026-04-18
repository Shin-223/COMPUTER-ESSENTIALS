import { API_BASE_URL, IS_MOCK_MODE } from '../config'
import { httpJson } from '../http'
import { dbRead, dbUpdate, ensureDb } from '../mock/store'
import { getSessionHeaders } from '../../auth/session'

function mapProductOut(p) {
  return {
    id: p.id,
    sku: p.sku,
    name: p.name,
    priceCents: p.price_cents,
    rating: Number(p.rating ?? 0),
    blurb: p.blurb ?? '',
    tags: Array.isArray(p.tags) ? p.tags : [],
    imageUrl: p.image_url ?? null,
    category: p.category ?? 'Uncategorized',
    categoryId: p.category_id ?? null,
  }
}

export async function listProducts() {
  if (!IS_MOCK_MODE) {
    return httpJson(`${API_BASE_URL}/api/products`, { headers: getSessionHeaders() })
  }

  ensureDb()
  const db = dbRead()
  return db.products.map(mapProductOut)
}

export async function upsertProduct(product) {
  if (!IS_MOCK_MODE) {
    return httpJson(`${API_BASE_URL}/api/products`, {
      method: 'POST',
      headers: getSessionHeaders(),
      body: JSON.stringify(product),
    })
  }

  const now = new Date().toISOString()
  dbUpdate((db) => {
    const id = product.id || crypto.randomUUID?.() || String(Math.random())
    const existingIdx = db.products.findIndex((p) => p.id === id)
    const categoryName = db.categories.find((c) => c.id === product.categoryId)?.name || product.category || 'Uncategorized'
    const row = {
      id,
      sku: product.sku || product.id || id,
      name: product.name,
      price_cents: Number(product.priceCents) || 0,
      rating: Number(product.rating) || 0,
      blurb: product.blurb || null,
      tags: Array.isArray(product.tags) ? product.tags : [],
      image_url: product.imageUrl || null,
      category: categoryName,
      category_id: product.categoryId || null,
      created_at: existingIdx >= 0 ? db.products[existingIdx].created_at : now,
      updated_at: now,
    }
    if (existingIdx >= 0) db.products[existingIdx] = row
    else db.products.unshift(row)
    return db
  })
}

export async function deleteProduct(id) {
  if (!IS_MOCK_MODE) {
    return httpJson(`${API_BASE_URL}/api/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getSessionHeaders(),
    })
  }

  dbUpdate((db) => {
    db.products = db.products.filter((p) => p.id !== id)
    return db
  })
}
