import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { useCart } from '../cart/CartProvider.jsx'
import { fetchProductsBySkus } from '../app/api'
import { placeOrder } from '../app/api/orders'
import { formatMoney } from '../app/format'

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { user, loginWithGoogle } = useAuth()
  const { cartBySku, clear } = useCart()

  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)
  const [lineItems, setLineItems] = useState([])
  const [summaryLoading, setSummaryLoading] = useState(false)

  const skus = Object.keys(cartBySku)

  useEffect(() => {
    let mounted = true

    async function loadSummary() {
      if (skus.length === 0) {
        if (!mounted) return
        setLineItems([])
        return
      }

      try {
        setSummaryLoading(true)
        const products = await fetchProductsBySkus(skus)
        if (!mounted) return

        const bySku = new Map(products.map((p) => [p.sku, p]))
        const rows = skus
          .map((sku) => {
            const p = bySku.get(sku)
            const qty = Number(cartBySku[sku]) || 0
            if (qty <= 0) return null
            return {
              sku,
              productId: p?.id ?? null,
              name: p?.name ?? sku,
              priceCents: Number(p?.priceCents ?? 0),
              qty,
            }
          })
          .filter(Boolean)

        setLineItems(rows)
      } catch (e) {
        if (!mounted) return
        setError(e)
      } finally {
        if (!mounted) return
        setSummaryLoading(false)
      }
    }

    loadSummary()

    return () => {
      mounted = false
    }
  }, [skus.join('|'), cartBySku])

  const totals = useMemo(() => {
    const subtotal = lineItems.reduce((sum, it) => sum + it.priceCents * it.qty, 0)
    const shipping = subtotal > 0 ? 799 : 0
    const tax = Math.round(subtotal * 0.08)
    const total = subtotal + shipping + tax
    return { subtotal, shipping, tax, total }
  }, [lineItems])

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!user) {
      setError(new Error('Please sign in to place an order.'))
      return
    }

    if (lineItems.length === 0) return

    try {
      setStatus('placing')

      await placeOrder({
        userId: user.id,
        items: lineItems,
        totals,
      })

      clear()
      setStatus('success')
    } catch (e2) {
      setError(e2)
      setStatus('idle')
    }
  }

  const canPlace = lineItems.length > 0 && status !== 'placing'

  return (
    <div className="checkoutGrid">
      <section className="panel">
        <h2 className="h2">Checkout</h2>
        <p className="muted">Orders are stored locally for now (MySQL-ready API later).</p>

        {status === 'success' ? (
          <div className="success">
            <div className="successTitle">Order placed!</div>
            <div className="muted">You can view it in Orders.</div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn primary" onClick={() => navigate('/orders')}>
                View orders
              </button>
              <button className="btn ghost" onClick={() => navigate('/products')}>
                Back to products
              </button>
            </div>
          </div>
        ) : (
          <form className="form" onSubmit={onSubmit}>
            {!user ? (
              <div className="panel" style={{ borderStyle: 'dashed' }}>
                <div className="emptyTitle">Sign in to place your order</div>
                <div className="muted">For now this uses demo login; Google OAuth will be in the backend later.</div>
                <div style={{ marginTop: 10 }}>
                  <button type="button" className="btn primary" onClick={loginWithGoogle}>
                    Login
                  </button>
                </div>
              </div>
            ) : null}

            {error ? <div className="muted">{String(error.message || error)}</div> : null}

            <button className="btn primary" type="submit" disabled={!canPlace}>
              {status === 'placing' ? 'Placing…' : `Place order (${formatMoney(totals.total)})`}
            </button>
          </form>
        )}
      </section>

      <aside className="panel">
        <h2 className="h2">Order summary</h2>
        <div className="summaryList">
          {summaryLoading ? <div className="muted">Loading summary…</div> : null}

          {!summaryLoading && lineItems.length === 0 ? (
            <div className="muted">Your cart is empty.</div>
          ) : (
            lineItems.map((it) => (
              <div key={it.sku} className="summaryItem">
                <div>
                  <div className="summaryName">{it.name}</div>
                  <div className="muted">Qty {it.qty}</div>
                </div>
                <div className="summaryPrice">{formatMoney(it.priceCents * it.qty)}</div>
              </div>
            ))
          )}
        </div>

        <div className="totals">
          <div className="row">
            <span className="muted">Subtotal</span>
            <span>{formatMoney(totals.subtotal)}</span>
          </div>
          <div className="row">
            <span className="muted">Shipping</span>
            <span>{formatMoney(totals.shipping)}</span>
          </div>
          <div className="row">
            <span className="muted">Tax</span>
            <span>{formatMoney(totals.tax)}</span>
          </div>
          <div className="row total">
            <span>Total</span>
            <span>{formatMoney(totals.total)}</span>
          </div>
        </div>
      </aside>
    </div>
  )
}
