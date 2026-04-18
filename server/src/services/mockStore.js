function nowIso() {
  return new Date().toISOString()
}

const db = {
  categories: [
    { id: 'cat-keyboards', name: 'Keyboards', created_at: nowIso(), updated_at: nowIso() },
    { id: 'cat-mice', name: 'Mice', created_at: nowIso(), updated_at: nowIso() },
    { id: 'cat-monitors', name: 'Monitors', created_at: nowIso(), updated_at: nowIso() },
  ],
  products: [
    {
      id: 'prod-kb-01',
      sku: 'kb-01',
      name: 'Mechanical Keyboard (TKL)',
      price_cents: 6999,
      rating: 4.7,
      blurb: 'Tactile switches, solid feel, compact layout.',
      tags: ['tkl', 'usb-c', 'rgb'],
      image_url: null,
      category_id: 'cat-keyboards',
      created_at: nowIso(),
      updated_at: nowIso(),
    },
    {
      id: 'prod-ms-01',
      sku: 'ms-01',
      name: 'Wireless Mouse',
      price_cents: 2999,
      rating: 4.5,
      blurb: 'Comfortable shape with smooth tracking.',
      tags: ['wireless', 'battery'],
      image_url: null,
      category_id: 'cat-mice',
      created_at: nowIso(),
      updated_at: nowIso(),
    },
  ],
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
  orders: [],
  order_items: [],
}

export function mockRead() {
  return db
}

export function mockNextId(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`
}

export function mockNow() {
  return nowIso()
}
