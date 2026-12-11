import { NavLink } from 'react-router-dom';
import { Home, Store, ShoppingBag, Package, User } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';

const MobileBottomNav = () => {
  const { itemCount } = useCart();
  const { isAuthenticated, t } = useAuth();

  const items = [
    { to: '/', label: t.home, icon: Home },
    { to: '/shop', label: t.shop, icon: Store },
    { to: '/cart', label: t.cart, icon: ShoppingBag, badge: itemCount },
    { to: '/my-orders', label: t.orders, icon: Package },
    { to: isAuthenticated ? '/profile' : '/login', label: t.profile, icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex md:hidden items-center justify-around border-t border-gold/25 bg-white/95 backdrop-blur-md px-1 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `relative flex min-h-[48px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[11px] font-medium transition-colors ${
                isActive ? 'text-maroon font-semibold' : 'text-ink-muted'
              }`
            }
          >
            <div className="relative">
              <Icon className="h-5 w-5" />
              {item.badge > 0 && (
                <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-maroon px-1 text-[10px] font-bold text-cream">
                  {item.badge}
                </span>
              )}
            </div>
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};

export default MobileBottomNav;
