import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import './App.css'
import { useAuth } from './auth/AuthProvider.jsx'
import { useCart } from './cart/CartProvider.jsx'
import { formatMoney } from './app/format'

function Pill({ children }) {
  return <span className="pill">{children}</span>
}

function Drawer({ open, title, children, onClose }) {
  useEffect(() => {
    if (!open) return

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  return (
    <div className={open ? 'drawerWrap open' : 'drawerWrap'} aria-hidden={!open}>
      <div className="drawerBackdrop" onMouseDown={onClose} role="presentation" />
      <aside className="drawer" role="dialog" aria-label={title}>
        <div className="drawerHeader">
          <div className="drawerTitle">{title}</div>
          <button className="iconBtn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="drawerBody">{children}</div>
      </aside>
    </div>
  )
}

function AuthChip() {
  const { loading, error, user, profile, logout } = useAuth()

  if (loading) return <span className="muted">Signing in…</span>

  if (!user) {
    return (
      <button className="btn primary" onClick={() => (window.location.href = '/login')}>
        Login / Sign up
      </button>
    )
  }

  const label = profile?.full_name ?? user.email ?? 'Signed in'

  return (
    <div className="authChip">
      <div className="authName" title={label}>
        {profile?.avatar_url ? <img className="avatar" alt="" src={profile.avatar_url} /> : null}
        <span>{label}</span>
        {profile?.role === 'admin' ? <span className="pill">Admin</span> : null}
      </div>
      <button className="btn ghost" onClick={logout}>
        Logout
      </button>
      {error ? <span className="muted">Auth error</span> : null}
    </div>
  )
}

export default function App() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, profile } = useAuth()
  const { cartBySku, setQty, clear, count } = useCart()

  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => {
    if (window.location.hash?.startsWith('#/')) {
      const path = window.location.hash.slice(1)
      window.location.hash = ''
      navigate(path, { replace: true })
    }
  }, [navigate])

  useEffect(() => {
    setCartOpen(false)
  }, [location.pathname])

  const cartSkus = Object.keys(cartBySku)

  const subtotal = useMemo(() => {
    return cartSkus.length
  }, [cartSkus.length])

  const guestNav = (
    <>
      <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/">
        Home
      </NavLink>
      <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/about">
        About
      </NavLink>
      <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/promotions">
        Promotions
      </NavLink>
      <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/contact">
        Contact
      </NavLink>
      <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/login">
        Login
      </NavLink>
    </>
  )

  const userNav = (
    <>
      <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/products">
        Products
      </NavLink>
      <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/checkout">
        Checkout
      </NavLink>
      <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/orders">
        Orders
      </NavLink>
      <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/profile">
        Profile
      </NavLink>
      {profile?.role === 'admin' ? (
        <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/admin">
          Admin
        </NavLink>
      ) : null}
    </>
  )

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbarInner">
          <NavLink className="brand" to={user ? '/products' : '/'}>
            <div className="logoMark" aria-hidden="true">
              CE
            </div>
            <div>
              <div className="brandName">Computer Essentials</div>
              <div className="brandTag">Simple gear for school, work, and gaming</div>
            </div>
          </NavLink>

          <nav className="nav">{user ? userNav : guestNav}</nav>

          <div className="topActions">
            <AuthChip />
            {user ? (
              <button className="btn ghost" onClick={() => setCartOpen(true)}>
                Cart <span className="badge">{count}</span>
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="main">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footerInner">
          <span className="muted">© {new Date().getFullYear()} Computer Essentials</span>
          <span className="muted">DB-backed store</span>
        </div>
      </footer>

      {user ? (
        <Drawer open={cartOpen} title="Your cart" onClose={() => setCartOpen(false)}>
          {cartSkus.length === 0 ? (
            <div className="emptyCart">
              <div className="emptyTitle">Your cart is empty</div>
              <div className="muted">Add a few items to get started.</div>
            </div>
          ) : (
            <div className="cartList">
              {cartSkus.map((sku) => (
                <div key={sku} className="cartItem">
                  <div className="cartItemMain">
                    <div className="cartItemName">{sku}</div>
                    <div className="cartItemMeta">
                      <Pill>SKU</Pill>
                      <Pill>Qty {cartBySku[sku]}</Pill>
                    </div>
                  </div>
                  <div className="cartItemRight">
                    <input
                      className="qty"
                      inputMode="numeric"
                      value={cartBySku[sku]}
                      onChange={(e) => setQty(sku, e.target.value)}
                      aria-label={`Quantity for ${sku}`}
                    />
                    <button className="iconBtn" onClick={() => setQty(sku, 0)} aria-label="Remove">
                      🗑
                    </button>
                  </div>
                </div>
              ))}

              <div className="cartTotals">
                <div className="row">
                  <span className="muted">Items</span>
                  <span>{formatMoney(subtotal * 0)}</span>
                </div>
                <div className="cartActions">
                  <button className="btn ghost" onClick={clear}>
                    Clear
                  </button>
                  <button className="btn primary" onClick={() => navigate('/checkout')}>
                    Go to checkout
                  </button>
                </div>
              </div>
            </div>
          )}
        </Drawer>
      ) : null}
    </div>
  )
}
