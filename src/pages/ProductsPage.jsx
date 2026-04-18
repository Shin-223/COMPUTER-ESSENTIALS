import { useEffect, useMemo, useState } from 'react'
import { fetchProducts } from '../app/api'
import { useCart } from '../cart/CartProvider.jsx'
import { formatMoney } from '../app/format'
import { useAuth } from '../auth/AuthProvider.jsx'
import imgKb from '../assets/products/kb-01.svg'
import imgMs from '../assets/products/ms-01.svg'
import imgHd from '../assets/products/hd-01.svg'
import imgHs from '../assets/products/hs-01.svg'
import imgMn from '../assets/products/mn-01.svg'
import imgUsb from '../assets/products/usbh-01.svg'

const IMAGE_BY_SKU = {
  'kb-01': imgKb,
  'ms-01': imgMs,
  'hd-01': imgHd,
  'hs-01': imgHs,
  'mn-01': imgMn,
  'usbh-01': imgUsb,
}

function Pill({ children }) {
  return <span className="pill">{children}</span>
}

function Modal({ open, title, children, onClose }) {
  useEffect(() => {
    if (!open) return

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="overlay" role="presentation" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modalHeader">
          <div className="modalTitle">{title}</div>
          <button className="iconBtn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="modalBody">{children}</div>
      </div>
    </div>
  )
}

function ProductImage({ product, className = 'cardImage' }) {
  const src = product.imageUrl || IMAGE_BY_SKU[product.sku] || null

  if (!src) {
    return (
      <div className={`${className} fallback`} aria-hidden="true">
        {product.name.slice(0, 2).toUpperCase()}
      </div>
    )
  }

  return <img className={className} src={src} alt={product.name} loading="lazy" />
}

function ProductCard({ product, canAdd, onRequireLogin, onView, onAdd }) {
  return (
    <article
      className="card cardClickable"
      role="button"
      tabIndex={0}
      onClick={() => onView(product.sku)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onView(product.sku)
        }
      }}
    >
      <ProductImage product={product} />
      <div className="cardTop">
        <div className="cardName">{product.name}</div>
        <div className="cardPrice">{formatMoney(product.priceCents)}</div>
      </div>
      <div className="cardMeta">
        <Pill>{product.category}</Pill>
        <Pill>★ {product.rating.toFixed(1)}</Pill>
      </div>
      <p className="cardBlurb">{product.blurb}</p>
      <div className="cardActions">
        {canAdd ? (
          <button
            className="btn"
            onClick={(e) => {
              e.stopPropagation()
              onAdd(product.sku)
            }}
          >
            Add to cart
          </button>
        ) : (
          <button
            className="btn"
            onClick={(e) => {
              e.stopPropagation()
              onRequireLogin()
            }}
          >
            Login to add
          </button>
        )}
        <span className="muted">Click card for details</span>
      </div>
    </article>
  )
}

export default function ProductsPage() {
  const { add } = useCart()
  const { user, loginWithGoogle } = useAuth()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [allProducts, setAllProducts] = useState([])

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  const [quickViewSku, setQuickViewSku] = useState(null)

  useEffect(() => {
    let mounted = true

    async function run() {
      try {
        setLoading(true)
        setError(null)
        const data = await fetchProducts()
        if (!mounted) return
        setAllProducts(data)
      } catch (e) {
        if (!mounted) return
        setError(e)
      } finally {
        if (!mounted) return
        setLoading(false)
      }
    }

    run()

    return () => {
      mounted = false
    }
  }, [])

  const categories = useMemo(() => {
    const set = new Set(allProducts.map((p) => p.category))
    return ['All', ...Array.from(set).sort((a, b) => a.localeCompare(b))]
  }, [allProducts])

  const products = useMemo(() => {
    const q = query.trim().toLowerCase()
    return allProducts.filter((p) => {
      if (category !== 'All' && p.category !== category) return false
      if (!q) return true
      const hay = `${p.name} ${p.category} ${p.blurb} ${(p.tags || []).join(' ')}`.toLowerCase()
      return hay.includes(q)
    })
  }, [allProducts, query, category])

  const quickViewProduct = quickViewSku ? allProducts.find((p) => p.sku === quickViewSku) : null

  return (
    <>
      {!user ? (
        <section className="panel" style={{ marginBottom: 12, borderStyle: 'dashed' }}>
          <div className="emptyTitle">Guest mode: browsing only</div>
          <div className="muted">Login is required to add products to cart and checkout.</div>
          <div style={{ marginTop: 10 }}>
            <button className="btn primary" onClick={loginWithGoogle}>
              Login to shop
            </button>
          </div>
        </section>
      ) : null}

      <section className="hero">
        <div className="heroInner">
          <div>
            <h1 className="h1">Everything you need to set up your PC</h1>
            <p className="lead">Browse essentials, add to cart, and check out.</p>
          </div>
          <div className="heroCard">
            <div className="heroStat">
              <div className="heroStatNum">{allProducts.length}</div>
              <div className="muted">Products</div>
            </div>
            <div className="heroStat">
              <div className="heroStatNum">{Math.max(0, categories.length - 1)}</div>
              <div className="muted">Categories</div>
            </div>
          </div>
        </div>
      </section>

      <section className="filters">
        <div className="filtersInner">
          <div className="searchWrap">
            <input
              className="input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search keyboards, mice, monitor…"
              aria-label="Search products"
            />
          </div>
          <div className="selectWrap">
            <select
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <button
            className="btn ghost"
            onClick={() => {
              setQuery('')
              setCategory('All')
            }}
          >
            Reset
          </button>
        </div>
      </section>

      {loading ? <div className="panel">Loading products…</div> : null}
      {error ? (
        <div className="panel">
          <div className="emptyTitle">Could not load products</div>
          <div className="muted">{String(error.message || error)}</div>
        </div>
      ) : null}

      {!loading && !error ? (
        <section className="grid">
          {products.map((p) => (
            <ProductCard
              key={p.sku}
              product={p}
              canAdd={Boolean(user)}
              onRequireLogin={loginWithGoogle}
              onAdd={add}
              onView={(sku) => setQuickViewSku(sku)}
            />
          ))}
          {products.length === 0 ? (
            <div className="empty">
              <div className="emptyTitle">No matches</div>
              <div className="muted">Try a different search or category.</div>
            </div>
          ) : null}
        </section>
      ) : null}

      <Modal
        open={Boolean(quickViewProduct)}
        title={quickViewProduct ? quickViewProduct.name : 'Product'}
        onClose={() => setQuickViewSku(null)}
      >
        {quickViewProduct ? (
          <div className="quickView">
            <ProductImage product={quickViewProduct} className="quickImage" />
            <div className="quickRow">
              <div className="quickPrice">{formatMoney(quickViewProduct.priceCents)}</div>
              <div className="quickPills">
                <Pill>{quickViewProduct.category}</Pill>
                <Pill>★ {quickViewProduct.rating.toFixed(1)}</Pill>
              </div>
            </div>
            <p className="quickBlurb">{quickViewProduct.blurb}</p>
            <div className="tagRow">
              {(quickViewProduct.tags || []).map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
            <div className="quickActions">
              {user ? (
                <button className="btn primary" onClick={() => add(quickViewProduct.sku)}>
                  Add to cart
                </button>
              ) : (
                <button className="btn primary" onClick={loginWithGoogle}>
                  Login to add
                </button>
              )}
              <button className="btn ghost" onClick={() => setQuickViewSku(null)}>
                Close
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  )
}
