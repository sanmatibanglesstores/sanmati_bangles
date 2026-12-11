import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import MobileBottomNav from '../components/layout/MobileBottomNav';
import AdminSidebar from '../components/layout/AdminSidebar';
import AdminTopbar from '../components/layout/AdminTopbar';
import Loader from '../components/common/Loader';
import ProtectedRoute from './ProtectedRoute';
import AdminRoute from './AdminRoute';
import { useAuth } from '../hooks/useAuth';
import { adminService } from '../services/adminService';

// User Pages
import Home from '../pages/user/Home';
import Shop from '../pages/user/Shop';
import CategoryPage from '../pages/user/CategoryPage';
import ProductDetail from '../pages/user/ProductDetail';
import Cart from '../pages/user/Cart';
import Checkout from '../pages/user/Checkout';
import OrderSuccess from '../pages/user/OrderSuccess';
import MyOrders from '../pages/user/MyOrders';
import OrderDetail from '../pages/user/OrderDetail';
import Profile from '../pages/user/Profile';
import Login from '../pages/user/Login';
import Register from '../pages/user/Register';
import About from '../pages/user/About';
import Contact from '../pages/user/Contact';
import NotFound from '../pages/user/NotFound';

// Lazy-loaded Admin Pages (code-split for faster mobile storefront load)
const AdminLogin = lazy(() => import('../pages/admin/AdminLogin'));
const Dashboard = lazy(() => import('../pages/admin/Dashboard'));
const AdminProducts = lazy(() => import('../pages/admin/Products'));
const AddEditProduct = lazy(() => import('../pages/admin/AddEditProduct'));
const AdminCategories = lazy(() => import('../pages/admin/Categories'));
const AdminOrders = lazy(() => import('../pages/admin/Orders'));
const AdminOrderDetail = lazy(() => import('../pages/admin/OrderDetail'));
const AdminCustomers = lazy(() => import('../pages/admin/Customers'));
const AdminSettings = lazy(() => import('../pages/admin/Settings'));

const UserLayout = () => {
  const { settings } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />

      {/* Floating WhatsApp Button */}
      <a
        href={`https://wa.me/${settings.whatsappNumber || '919424565963'}?text=${encodeURIComponent(
          'Namaste! I need help with an order on Avani Jewellers.'
        )}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-emerald-600 p-3.5 text-white shadow-xl hover:bg-emerald-500 hover:scale-105 transition-all"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
    </div>
  );
};

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  // Poll pending order count every 45 seconds for new-order badge
  useEffect(() => {
    const fetchPending = async () => {
      try {
        const res = await adminService.getDashboard();
        setPendingCount(res?.stats?.pendingOrders || 0);
      } catch {
        // Ignore silent polling errors
      }
    };
    fetchPending();
    const interval = setInterval(fetchPending, 45000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-screen bg-cream">
      <AdminSidebar
        pendingCount={pendingCount}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex flex-1 flex-col min-w-0 lg:pl-64">
        <AdminTopbar
          pendingCount={pendingCount}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6">
          <Suspense fallback={<Loader fullPage />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};

const ScrollToTop = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search]);

  return null;
};

const AppRoutes = () => {
  return (
    <>
      <ScrollToTop />
      <Routes>
      {/* Storefront Routes */}
      <Route element={<UserLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/category/:slug" element={<CategoryPage />} />
        <Route path="/product/:slug" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order-success/:id"
          element={
            <ProtectedRoute>
              <OrderSuccess />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-orders"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-orders/:id"
          element={
            <ProtectedRoute>
              <OrderDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin Login */}
      <Route
        path="/admin/login"
        element={
          <Suspense fallback={<Loader fullPage />}>
            <AdminLogin />
          </Suspense>
        }
      />

      {/* Protected Admin Routes */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="products/new" element={<AddEditProduct />} />
        <Route path="products/edit/:id" element={<AddEditProduct />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="orders/:id" element={<AdminOrderDetail />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>
    </Routes>
    </>
  );
};

export default AppRoutes;
