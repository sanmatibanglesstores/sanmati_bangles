import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Clock,
  IndianRupee,
  Banknote,
  AlertTriangle,
  Plus,
  CalendarDays,
  CalendarRange,
  Calendar,
  Users,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatPrice, getOptimizedImageUrl } from '../../utils/formatPrice';
import StatCard from '../../components/admin/StatCard';
import OrderTable from '../../components/admin/OrderTable';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getDashboard()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader fullPage text="Loading shop dashboard..." />;

  const stats = data?.stats || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon">
            Shop Overview
          </h2>
          <p className="text-xs sm:text-sm text-ink-muted">
            Today&apos;s orders, COD collection &amp; inventory alerts
          </p>
        </div>
        <Link to="/admin/products/new">
          <Button>
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <StatCard
          title="Today's Orders"
          value={stats.todaysOrders ?? 0}
          icon={ShoppingBag}
          highlight
        />
        <StatCard
          title="This Week's Orders"
          value={stats.weekOrders ?? 0}
          subtitle="Sunday – Today"
          icon={CalendarDays}
        />
        <StatCard
          title="This Month's Orders"
          value={stats.monthOrders ?? 0}
          subtitle={new Date().toLocaleString('en-IN', { month: 'long' })}
          icon={CalendarRange}
        />
        <StatCard
          title="This Year's Orders"
          value={stats.yearOrders ?? 0}
          subtitle={String(new Date().getFullYear())}
          icon={Calendar}
        />
        <StatCard
          title="Pending Confirmation"
          value={stats.pendingOrders ?? 0}
          subtitle="Needs action"
          icon={Clock}
        />
        <StatCard
          title="Total Revenue"
          value={formatPrice(stats.totalRevenue || 0)}
          icon={IndianRupee}
        />
        <StatCard
          title="COD Pending Collection"
          value={formatPrice(stats.codPendingAmount || 0)}
          subtitle="With courier / in transit"
          icon={Banknote}
        />
        <StatCard
          title="Total Customers"
          value={stats.totalCustomers ?? 0}
          subtitle="Registered buyers"
          icon={Users}
        />
      </div>

      {/* Low Stock Alert */}
      {data?.lowStockProducts?.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            Low Stock Products (5 or fewer left)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {data.lowStockProducts.map((p) => (
              <Link
                key={p._id}
                to={`/admin/products/edit/${p._id}`}
                className="flex items-center gap-3 rounded-xl bg-white p-2.5 border border-amber-200 hover:shadow"
              >
                <img
                  src={getOptimizedImageUrl(p.images?.[0]?.url, 100)}
                  alt={p.name}
                  className="h-11 w-11 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink">{p.name}</p>
                  <p className="text-xs font-bold text-rose-600">Stock: {p.stock}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recent Orders */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl font-bold text-maroon">Recent Orders</h3>
          <Link to="/admin/orders" className="text-sm font-semibold text-maroon hover:underline">
            View All Orders →
          </Link>
        </div>
        <OrderTable orders={data?.recentOrders || []} />
      </div>
    </div>
  );
};

export default Dashboard;
