import { NavLink, Outlet } from 'react-router-dom'

export default function AdminLayout() {
  return (
    <div className="checkoutGrid" style={{ gridTemplateColumns: '260px 1fr' }}>
      <aside className="panel" style={{ alignSelf: 'start', position: 'sticky', top: 92 }}>
        <h2 className="h2">Admin</h2>
        <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
          <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/admin">
            Dashboard
          </NavLink>
          <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/admin/products">
            Products
          </NavLink>
          <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/admin/categories">
            Categories
          </NavLink>
          <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/admin/orders">
            Orders
          </NavLink>
          <NavLink className={({ isActive }) => (isActive ? 'navLink active' : 'navLink')} to="/admin/users">
            Users
          </NavLink>
        </div>
      </aside>
      <section className="panel">
        <Outlet />
      </section>
    </div>
  )
}
