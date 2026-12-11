import { Menu, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const AdminTopbar = ({ onOpenSidebar, pendingCount = 0, title = 'Admin Panel' }) => {
  const { user, settings } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-cream-200 bg-white px-4 py-3 shadow-sm no-print">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="touch-target lg:hidden flex items-center justify-center rounded-xl border border-cream-200 text-maroon hover:bg-maroon-50"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="font-serif text-xl sm:text-2xl font-bold text-maroon">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/admin/orders?status=Pending"
          className="touch-target relative flex items-center justify-center rounded-xl border border-cream-200 px-3 py-2 text-sm font-medium text-ink hover:bg-maroon-50"
          title="Pending Orders"
        >
          <Bell className="h-5 w-5 text-maroon" />
          {pendingCount > 0 && (
            <span className="ml-1.5 rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
              {pendingCount} New
            </span>
          )}
        </Link>
        <div className="hidden sm:block text-right">
          <p className="text-xs font-semibold text-ink">
            {settings?.shopName || user?.name || 'Admin'}
          </p>
          <p className="text-[11px] text-ink-muted">
            {settings?.phones?.[0] || user?.phone}
          </p>
        </div>
      </div>
    </header>
  );
};

export default AdminTopbar;
