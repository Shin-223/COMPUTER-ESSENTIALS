import { getDb, hasDb } from '../db.js'
import { mockNow, mockNextId, mockRead } from './mockStore.js'

function mapProduct(row, categoriesById) {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    priceCents: Number(row.price_cents || 0),
    rating: Number(row.rating || 0),
    blurb: row.blurb || '',
    tags: Array.isArray(row.tags) ? row.tags : row.tags ? JSON.parse(row.tags) : [],
    imageUrl: row.image_url || null,
    category: categoriesById.get(row.category_id) || 'Uncategorized',
    categoryId: row.category_id || null,
  }
}

export async function listCategories() {
  if (!hasDb()) {
    return [...mockRead().categories].sort((a, b) => a.name.localeCompare(b.name))
  }

  const db = await getDb()
  const [rows] = await db.query('select id, name, created_at, updated_at from categories order by name asc')
  return rows
}

export async function upsertCategory(category) {
  if (!hasDb()) {
    const db = mockRead()
    const now = mockNow()
    const id = category.id || mockNextId('cat')
    const i = db.categories.findIndex((c) => c.id === id)
    const row = {
      id,
      name: category.name,
      created_at: i >= 0 ? db.categories[i].created_at : now,
      updated_at: now,
    }
    if (i >= 0) db.categories[i] = row
    else db.categories.push(row)
    return row
  }

  const db = await getDb()
  const id = category.id || mockNextId('cat')
  await db.query(
    `insert into categories (id, name) values (?, ?)
     on duplicate key update name = values(name), updated_at = current_timestamp`,
    [id, category.name],
  )
  return { id, name: category.name }
}

export async function removeCategory(id) {
  if (!hasDb()) {
    const db = mockRead()
    db.categories = db.categories.filter((c) => c.id !== id)
    db.products = db.products.map((p) => (p.category_id === id ? { ...p, category_id: null } : p))
    return
  }

  const db = await getDb()
  await db.query('update products set category_id = null where category_id = ?', [id])
  await db.query('delete from categories where id = ?', [id])
}

export async function listProducts() {
  if (!hasDb()) {
    const db = mockRead()
    const categoriesById = new Map(db.categories.map((c) => [c.id, c.name]))
    return db.products.map((p) => mapProduct(p, categoriesById))
  }

  const db = await getDb()
  const [cats] = await db.query('select id, name from categories')
  const categoriesById = new Map(cats.map((c) => [c.id, c.name]))
  const [rows] = await db.query(
    'select id, sku, name, price_cents, rating, blurb, tags, image_url, category_id from products order by created_at desc',
  )
  return rows.map((p) => mapProduct(p, categoriesById))
}

export async function listProductsBySkus(skus) {
  const all = await listProducts()
  const set = new Set(skus)
  return all.filter((p) => set.has(p.sku))
}

export async function upsertProduct(product) {
  if (!hasDb()) {
    const db = mockRead()
    const now = mockNow()
    const id = product.id || mockNextId('prod')
    const i = db.products.findIndex((p) => p.id === id)
    const row = {
      id,
      sku: product.sku || id,
      name: product.name,
      price_cents: Number(product.priceCents || 0),
      rating: Number(product.rating || 0),
      blurb: product.blurb || null,
      tags: Array.isArray(product.tags) ? product.tags : [],
      image_url: product.imageUrl || null,
      category_id: product.categoryId || null,
      created_at: i >= 0 ? db.products[i].created_at : now,
      updated_at: now,
    }
    if (i >= 0) db.products[i] = row
    else db.products.unshift(row)
    return row
  }

  const db = await getDb()
  const id = product.id || mockNextId('prod')
  const tags = JSON.stringify(Array.isArray(product.tags) ? product.tags : [])
  await db.query(
    `insert into products (id, sku, name, price_cents, rating, blurb, tags, image_url, category_id)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?)
     on duplicate key update
       sku = values(sku),
       name = values(name),
       price_cents = values(price_cents),
       rating = values(rating),
       blurb = values(blurb),
       tags = values(tags),
       image_url = values(image_url),
       category_id = values(category_id),
       updated_at = current_timestamp`,
    [
      id,
      product.sku || id,
      product.name,
      Number(product.priceCents || 0),
      Number(product.rating || 0),
      product.blurb || null,
      tags,
      product.imageUrl || null,
      product.categoryId || null,
    ],
  )

  return { id }
}

export async function removeProduct(id) {
  if (!hasDb()) {
    const db = mockRead()
    db.products = db.products.filter((p) => p.id !== id)
    return
  }

  const db = await getDb()
  await db.query('delete from products where id = ?', [id])
}

export async function placeOrder({ userId, items }) {
  const subtotal = items.reduce((sum, it) => sum + Number(it.priceCents || 0) * Number(it.qty || 0), 0)
  const shipping = subtotal > 0 ? 799 : 0
  const tax = Math.round(subtotal * 0.08)
  const total = subtotal + shipping + tax

  if (!hasDb()) {
    const db = mockRead()
    const now = mockNow()
    const id = mockNextId('ord')
    db.orders.unshift({
      id,
      user_id: userId,
      status: 'placed',
      subtotal_cents: subtotal,
      shipping_cents: shipping,
      tax_cents: tax,
      total_cents: total,
      created_at: now,
      updated_at: now,
    })
    for (const it of items) {
      db.order_items.push({
        id: mockNextId('item'),
        order_id: id,
        product_id: it.productId || null,
        name_snapshot: it.name,
        price_cents_snapshot: Number(it.priceCents || 0),
        qty: Number(it.qty || 0),
        created_at: now,
      })
    }
    return { id }
  }

  const db = await getDb()
  const conn = await db.getConnection()
  try {
    await conn.beginTransaction()

    const id = mockNextId('ord')
    await conn.query(
      `insert into orders (id, user_id, status, subtotal_cents, shipping_cents, tax_cents, total_cents)
       values (?, ?, 'placed', ?, ?, ?, ?)`,
      [id, userId, subtotal, shipping, tax, total],
    )

    for (const it of items) {
      await conn.query(
        `insert into order_items (id, order_id, product_id, name_snapshot, price_cents_snapshot, qty)
         values (?, ?, ?, ?, ?, ?)`,
        [
          mockNextId('item'),
          id,
          it.productId || null,
          it.name,
          Number(it.priceCents || 0),
          Number(it.qty || 0),
        ],
      )
    }

    await conn.commit()
    return { id }
  } catch (error) {
    await conn.rollback()
    throw error
  } finally {
    conn.release()
  }
}

export async function listOrdersByUser(userId) {
  const all = await listAllOrders()
  return all.filter((o) => o.user_id === userId)
}

export async function listAllOrders() {
  if (!hasDb()) {
    const db = mockRead()
    return db.orders.map((o) => ({
      ...o,
      order_items: db.order_items.filter((it) => it.order_id === o.id),
    }))
  }

  const db = await getDb()
  const [orders] = await db.query('select * from orders order by created_at desc')
  const [items] = await db.query('select * from order_items')
  return orders.map((o) => ({
    ...o,
    order_items: items.filter((it) => it.order_id === o.id),
  }))
}

export async function updateOrderStatus(id, status) {
  if (!hasDb()) {
    const db = mockRead()
    const i = db.orders.findIndex((o) => o.id === id)
    if (i >= 0) db.orders[i] = { ...db.orders[i], status, updated_at: mockNow() }
    return
  }

  const db = await getDb()
  await db.query('update orders set status = ?, updated_at = current_timestamp where id = ?', [status, id])
}
