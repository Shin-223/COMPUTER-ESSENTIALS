import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import App from '../App.jsx'
import HomePage from '../pages/HomePage.jsx'
import AboutPage from '../pages/AboutPage.jsx'
import PromotionsPage from '../pages/PromotionsPage.jsx'
import ContactPage from '../pages/ContactPage.jsx'
import ProductsPage from '../pages/ProductsPage.jsx'
import CheckoutPage from '../pages/CheckoutPage.jsx'
import OrdersPage from '../pages/OrdersPage.jsx'
import ProfilePage from '../pages/ProfilePage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import AdminGuard from '../components/AdminGuard.jsx'
import AdminLayout from '../pages/admin/AdminLayout.jsx'
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx'
import AdminProductsPage from '../pages/admin/AdminProductsPage.jsx'
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage.jsx'
import AdminOrdersPage from '../pages/admin/AdminOrdersPage.jsx'
import AdminUsersPage from '../pages/admin/AdminUsersPage.jsx'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/promotions" element={<PromotionsPage />} />
          <Route path="/contact" element={<ContactPage />} />

          <Route path="/products" element={<ProductsPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route element={<AdminGuard />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="users" element={<AdminUsersPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
