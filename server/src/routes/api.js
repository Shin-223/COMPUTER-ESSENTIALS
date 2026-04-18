import express from 'express'
import {
  listCategories,
  listProducts,
  listProductsBySkus,
  listAllOrders,
  listOrdersByUser,
  placeOrder,
  removeCategory,
  removeProduct,
  updateOrderStatus,
  upsertCategory,
  upsertProduct,
} from '../services/commerceService.js'
import { listUsers, updateProfile, updateUserRole } from '../services/userService.js'
import { getRequestUser, requireAdmin } from '../auth.js'

export const apiRouter = express.Router()

apiRouter.get('/health', (_req, res) => {
  res.json({ ok: true })
})

apiRouter.get('/products', async (_req, res, next) => {
  try {
    res.json(await listProducts())
  } catch (e) {
    next(e)
  }
})

apiRouter.post('/products', requireAdmin, async (req, res, next) => {
  try {
    const body = req.body || {}
    await upsertProduct({
      id: body.id || null,
      sku: body.sku || null,
      name: body.name,
      priceCents: body.priceCents,
      rating: body.rating,
      blurb: body.blurb,
      tags: body.tags,
      imageUrl: body.imageUrl,
      categoryId: body.categoryId || null,
    })
    res.json({ ok: true })
  } catch (e) {
    next(e)
  }
})

apiRouter.delete('/products/:id', requireAdmin, async (req, res, next) => {
  try {
    await removeProduct(req.params.id)
    res.json({ ok: true })
  } catch (e) {
    next(e)
  }
})

apiRouter.get('/categories', async (_req, res, next) => {
  try {
    res.json(await listCategories())
  } catch (e) {
    next(e)
  }
})

apiRouter.post('/categories', requireAdmin, async (req, res, next) => {
  try {
    await upsertCategory({ id: req.body?.id || null, name: req.body?.name })
    res.json({ ok: true })
  } catch (e) {
    next(e)
  }
})

apiRouter.delete('/categories/:id', requireAdmin, async (req, res, next) => {
  try {
    await removeCategory(req.params.id)
    res.json({ ok: true })
  } catch (e) {
    next(e)
  }
})

apiRouter.post('/orders', async (req, res, next) => {
  try {
    const user = getRequestUser(req)
    const skus = (req.body?.items || []).map((x) => x.sku).filter(Boolean)
    const products = await listProductsBySkus(skus)
    const bySku = new Map(products.map((p) => [p.sku, p]))

    const items = (req.body?.items || [])
      .map((it) => {
        const p = bySku.get(it.sku)
        if (!p) return null
        return {
          productId: p.id,
          name: p.name,
          priceCents: p.priceCents,
          qty: Number(it.qty || 0),
        }
      })
      .filter((it) => it && it.qty > 0)

    const created = await placeOrder({ userId: user.id, items })
    res.json(created)
  } catch (e) {
    next(e)
  }
})

apiRouter.get('/orders/me', async (req, res, next) => {
  try {
    const user = getRequestUser(req)
    res.json(await listOrdersByUser(user.id))
  } catch (e) {
    next(e)
  }
})

apiRouter.get('/orders', requireAdmin, async (_req, res, next) => {
  try {
    res.json(await listAllOrders())
  } catch (e) {
    next(e)
  }
})

apiRouter.patch('/orders/:id', requireAdmin, async (req, res, next) => {
  try {
    await updateOrderStatus(req.params.id, req.body?.status || 'placed')
    res.json({ ok: true })
  } catch (e) {
    next(e)
  }
})

apiRouter.get('/users', requireAdmin, async (_req, res, next) => {
  try {
    res.json(await listUsers())
  } catch (e) {
    next(e)
  }
})

apiRouter.patch('/users/:id', requireAdmin, async (req, res, next) => {
  try {
    await updateUserRole(req.params.id, req.body?.role || 'user')
    res.json({ ok: true })
  } catch (e) {
    next(e)
  }
})

apiRouter.patch('/profile', async (req, res, next) => {
  try {
    const user = getRequestUser(req)
    const updated = await updateProfile(user.id, {
      full_name: req.body?.full_name || null,
    })
    res.json(updated || { ok: true })
  } catch (e) {
    next(e)
  }
})
