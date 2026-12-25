import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from '@/components/layout/navbar.tsx'
import Footer from '@/components/layout/footer.tsx'
import ProtectedRoute from '@/components/ui/protected-route.tsx'
import AdminRoute from '@/components/ui/admin-route.tsx'
import Home from '@/pages/home/home.tsx'
import Products from '@/pages/products/products.tsx'
import ProductDetail from '@/pages/product-detail/product-detail.tsx'
import Login from '@/pages/login/login.tsx'
import Register from '@/pages/register/register.tsx'
import ForgotPassword from '@/pages/forgot-password/forgot-password.tsx'
import ResetPassword from '@/pages/reset-password/reset-password.tsx'
import Account from '@/pages/account/account.tsx'
import AdminDashboard from '@/pages/admin/admin.tsx'

const App = () => {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <Account />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
        </Routes>
        <Footer />
      </div>
    </Router>
  )
}

export default App
