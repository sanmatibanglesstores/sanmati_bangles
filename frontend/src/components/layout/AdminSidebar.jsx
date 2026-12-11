import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Settings,
  Store,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const AdminSidebar = ({ pendingCount = 0, isOpen, onClose }) => {
  const { logout, settings } = useAuth();

  const links = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/orders', label: 'Orders', icon: ShoppingCart, badge: pendingCount },
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/categories', label: 'Categories', icon: FolderTree },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/settings', label: 'Shop Settings', icon: Settings },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-maroon text-cream">
      <div className="flex items-center justify-between border-b border-gold/20 px-5 py-4">
        <div className="min-w-0">
          <p className="truncate font-serif text-lg font-bold text-gold-light">
            {settings.shopName || 'Avani Admin'}
          </p>
          <p className="text-[11px] text-cream/70">Admin Panel</p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="touch-target lg:hidden flex items-center justify-center rounded-lg text-cream/80 hover:bg-maroon-700"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1.5 p-3 overflow-y-auto">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex min-h-[46px] items-center justify-between rounded-xl px-4 text-sm font-medium transition-colors ${isActive
                  ? 'bg-gold text-maroon-900 font-semibold shadow-gold'
                  : 'text-cream/85 hover:bg-maroon-700 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-5 w-5" />
                {item.label}
              </span>
              {item.badge > 0 && (
                <span className="rounded-full bg-rose-500 px-2 py-0.5 text-xs font-bold text-white">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-gold/20 p-3 space-y-2">
        <Link
          to="/"
          className="flex min-h-[44px] items-center gap-3 rounded-xl px-4 text-sm font-medium text-gold-light hover:bg-maroon-700"
        >
          <Store className="h-5 w-5" />
          View Storefront
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-4 text-sm font-medium text-rose-200 hover:bg-rose-900/40"
        >
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:block lg:w-64 border-r border-gold/20 no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-ink/50" onClick={onClose} />
          <div className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;
