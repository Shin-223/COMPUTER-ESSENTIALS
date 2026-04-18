import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const LS_KEY = 'computer-essentials.cart.v2'

function safeParse(json, fallback) {
  try {
    const v = JSON.parse(json)
    return v ?? fallback
  } catch {
    return fallback
  }
}

function loadCart() {
  const raw = localStorage.getItem(LS_KEY)
  const parsed = raw ? safeParse(raw, {}) : {}
  if (!parsed || typeof parsed !== 'object') return {}
  return parsed
}

function saveCart(cartBySku) {
  localStorage.setItem(LS_KEY, JSON.stringify(cartBySku))
}

function clampQty(q) {
  const n = Number(q)
  if (!Number.isFinite(n)) return 1
  return Math.max(0, Math.min(99, Math.round(n)))
}

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cartBySku, setCartBySku] = useState(() => (typeof window !== 'undefined' ? loadCart() : {}))

  useEffect(() => {
    saveCart(cartBySku)
  }, [cartBySku])

  const api = useMemo(() => {
    const add = (sku) => {
      setCartBySku((prev) => {
        const next = { ...prev }
        next[sku] = clampQty((next[sku] || 0) + 1)
        return next
      })
    }

    const setQty = (sku, qty) => {
      setCartBySku((prev) => {
        const next = { ...prev }
        const q = clampQty(qty)
        if (q <= 0) delete next[sku]
        else next[sku] = q
        return next
      })
    }

    const clear = () => setCartBySku({})

    const count = Object.values(cartBySku).reduce((sum, qty) => sum + (Number(qty) || 0), 0)

    return { cartBySku, add, setQty, clear, count }
  }, [cartBySku])

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within <CartProvider>.')
  return ctx
}
