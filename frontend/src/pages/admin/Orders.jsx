import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { ORDER_STATUSES, INDIAN_STATES } from '../../utils/constants';
import OrderTable from '../../components/admin/OrderTable';
import OrderDetailsDrawer from '../../components/admin/OrderDetailsDrawer';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';

const toLocalDateStr = (d) => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const getPeriodDates = (period, customStart, customEnd) => {
  const now = new Date();
  const todayStr = toLocalDateStr(now);

  if (period === 'daily') {
    return { startDate: todayStr, endDate: todayStr };
  }
  if (period === 'weekly') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    return { startDate: toLocalDateStr(start), endDate: todayStr };
  }
  if (period === 'monthly') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { startDate: toLocalDateStr(start), endDate: todayStr };
  }
  if (period === 'yearly') {
    const start = new Date(now.getFullYear(), 0, 1);
    return { startDate: toLocalDateStr(start), endDate: todayStr };
  }
  if (period === 'custom') {
    return {
      startDate: customStart || undefined,
      endDate: customEnd || undefined,
    };
  }
  return { startDate: undefined, endDate: undefined };
};

const Orders = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState(searchParams.get('status') || 'All');
  const [stateFilter, setStateFilter] = useState('');
  const [period, setPeriod] = useState('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [page, setPage] = useState(1);

  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [drawerOrder, setDrawerOrder] = useState(null);

  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true);
      try {
        const { startDate, endDate } = getPeriodDates(period, customStart, customEnd);
        const res = await adminService.getOrders({
          page,
          limit: 15,
          status: status !== 'All' ? status : undefined,
          state: stateFilter || undefined,
          search: debouncedSearch || undefined,
          startDate,
          endDate,
        });
        setOrders(res.orders || []);
        setPagination(res.pagination || { total: 0, page: 1, pages: 1 });
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };
    loadOrders();
  }, [page, status, stateFilter, period, customStart, customEnd, debouncedSearch]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon">Orders</h2>
        <p className="text-xs sm:text-sm text-ink-muted">
          Confirm, pack, ship parcels across India &amp; track COD collection
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search order # (AJ-...) or phone..."
            className="w-full min-h-[44px] rounded-xl border border-cream-200 bg-white pl-10 pr-4 text-sm focus:border-maroon focus:outline-none"
          />
        </div>

        <select
          value={period}
          onChange={(e) => {
            setPeriod(e.target.value);
            setPage(1);
          }}
          className="min-h-[44px] rounded-xl border border-cream-200 bg-white px-3 text-sm font-medium text-ink"
        >
          <option value="all">All Time</option>
          <option value="daily">Daily (Today)</option>
          <option value="weekly">Weekly (This Week)</option>
          <option value="monthly">Monthly (This Month)</option>
          <option value="yearly">Yearly (This Year)</option>
          <option value="custom">Custom Date Range</option>
        </select>

        <select
          value={stateFilter}
          onChange={(e) => {
            setStateFilter(e.target.value);
            setPage(1);
          }}
          className="min-h-[44px] rounded-xl border border-cream-200 bg-white px-3 text-sm"
        >
          <option value="">All States</option>
          {INDIAN_STATES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        {(period !== 'all' || stateFilter || search || status !== 'All') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setPeriod('all');
              setCustomStart('');
              setCustomEnd('');
              setStateFilter('');
              setSearch('');
              setStatus('All');
              setPage(1);
            }}
          >
            <X className="h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      {period === 'custom' && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gold/25 bg-white p-3.5 shadow-card">
          <div>
            <label className="block text-[11px] font-medium text-ink-muted mb-1">From Date</label>
            <input
              type="date"
              value={customStart}
              onChange={(e) => {
                setCustomStart(e.target.value);
                setPage(1);
              }}
              className="min-h-[40px] rounded-xl border border-cream-200 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-ink-muted mb-1">To Date</label>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => {
                setCustomEnd(e.target.value);
                setPage(1);
              }}
              className="min-h-[40px] rounded-xl border border-cream-200 px-3 text-sm"
            />
          </div>
        </div>
      )}

      {/* Status Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {['All', ...ORDER_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => {
              setStatus(st);
              setPage(1);
            }}
            className={`shrink-0 min-h-[40px] rounded-full px-4 text-xs font-semibold transition-colors ${
              status === st
                ? 'bg-maroon text-cream'
                : 'bg-white border border-cream-200 text-ink hover:border-gold'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-cream-200 bg-white p-8 text-center text-sm text-ink-muted">
          No orders match your filters.
        </div>
      ) : (
        <OrderTable orders={orders} onQuickSelect={(o) => setDrawerOrder(o)} />
      )}

      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-xs font-medium text-ink-muted">
            Page {pagination.page} of {pagination.pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= pagination.pages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <OrderDetailsDrawer order={drawerOrder} onClose={() => setDrawerOrder(null)} />
    </div>
  );
};

export default Orders;
