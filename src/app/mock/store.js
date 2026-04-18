import { PRODUCTS as SEED_PRODUCTS } from '../../data/products'
import { initMockDb, loadMockDb, saveMockDb } from './mockDb'

function nowIso() {
  return new Date().toISOString()
}

function normalizeSeedProducts() {
  return SEED_PRODUCTS.map((p) => ({
    id: crypto.randomUUID?.() ?? p.id,
    sku: p.id,
    name: p.name,
    price_cents: p.priceCents,
    rating: p.rating,
    blurb: p.blurb,
    tags: p.tags,
    image_url: p.image,
    category: p.category,
    created_at: nowIso(),
    updated_at: nowIso(),
  }))
}

function seedCategoriesFromProducts(products) {
  const set = new Set(products.map((p) => p.category))
  return Array.from(set)
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ id: crypto.randomUUID?.() ?? name, name, created_at: nowIso(), updated_at: nowIso() }))
}

const DEFAULT_DB = (() => {
  const products = normalizeSeedProducts()
  const categories = seedCategoriesFromProducts(products)
  return {
    products,
    categories,
    orders: [],
    order_items: [],
    profiles: [
      {
        id: 'demo-user',
        email: 'user@example.com',
        full_name: 'Demo User',
        role: 'user',
        provider: 'demo',
        created_at: nowIso(),
        updated_at: nowIso(),
      },
      {
        id: 'demo-admin',
        email: 'admin@example.com',
        full_name: 'Demo Admin',
        role: 'admin',
        provider: 'demo',
        created_at: nowIso(),
        updated_at: nowIso(),
      },
    ],
  }
})()

export function ensureDb() {
  return initMockDb(DEFAULT_DB)
}

export function dbRead() {
  return loadMockDb() || ensureDb()
}

export function dbWrite(next) {
  saveMockDb(next)
  return next
}

export function dbUpdate(fn) {
  const db = dbRead()
  const next = fn(structuredClone ? structuredClone(db) : JSON.parse(JSON.stringify(db)))
  return dbWrite(next)
}
