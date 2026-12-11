import { useEffect, useState } from 'react';
import { Search, Phone, MapPin, Calendar, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { formatPrice } from '../../utils/formatPrice';
import { INDIAN_STATES } from '../../utils/constants';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);

  const [stateFilter, setStateFilter] = useState('');
  const [joinedPeriod, setJoinedPeriod] = useState('all');
  const [codFilter, setCodFilter] = useState('all');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    setLoading(true);
    adminService
      .getCustomers({
        search: debouncedSearch,
        state: stateFilter,
        joinedPeriod,
        codFilter,
        sort,
      })
      .then(setCustomers)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [debouncedSearch, stateFilter, joinedPeriod, codFilter, sort]);

  const hasActiveFilters =
    search || stateFilter || joinedPeriod !== 'all' || codFilter !== 'all' || sort !== 'newest';

  const handleReset = () => {
    setSearch('');
    setStateFilter('');
    setJoinedPeriod('all');
    setCodFilter('all');
    setSort('newest');
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon">Customers</h2>
        <p className="text-xs sm:text-sm text-ink-muted">
          {customers.length} customer{customers.length === 1 ? '' : 's'} matching filters
        </p>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, or city..."
            className="w-full min-h-[44px] rounded-xl border border-cream-200 bg-white pl-10 pr-4 text-sm focus:border-maroon focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">

        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          className="min-h-[44px] rounded-xl border border-cream-200 bg-white px-3 text-sm"
        >
          <option value="">All Locations (States)</option>
          {INDIAN_STATES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          value={joinedPeriod}
          onChange={(e) => setJoinedPeriod(e.target.value)}
          className="min-h-[44px] rounded-xl border border-cream-200 bg-white px-3 text-sm"
        >
          <option value="all">Joined: All Time</option>
          <option value="today">Joined: Today</option>
          <option value="week">Joined: This Week</option>
          <option value="month">Joined: This Month</option>
          <option value="year">Joined: This Year</option>
        </select>

        <select
          value={codFilter}
          onChange={(e) => setCodFilter(e.target.value)}
          className="min-h-[44px] rounded-xl border border-cream-200 bg-white px-3 text-sm"
        >
          <option value="all">COD Status: All</option>
          <option value="has_cod_remaining">COD Balance Due</option>
          <option value="no_cod_remaining">All COD Settled</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="min-h-[44px] rounded-xl border border-cream-200 bg-white px-3 text-sm font-medium"
        >
          <option value="newest">Sort: Recently Joined</option>
          <option value="oldest">Sort: Earliest Joined</option>
          <option value="spend_desc">Lifetime Spend: High to Low</option>
          <option value="spend_asc">Lifetime Spend: Low to High</option>
          <option value="cod_desc">Outstanding COD: High to Low</option>
          <option value="orders_desc">Order Volume: High to Low</option>
        </select>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={handleReset}>
              <X className="h-4 w-4" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : customers.length === 0 ? (
        <div className="rounded-2xl border border-cream-200 bg-white p-8 text-center text-sm text-ink-muted">
          No customers match your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map((c) => (
            <div
              key={c._id}
              className="rounded-2xl border border-gold/25 bg-white p-4 shadow-card space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-serif text-lg font-bold text-maroon truncate">{c.name}</h3>
                  <a
                    href={`tel:${c.phone}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-maroon"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {c.phone}
                  </a>
                </div>
                <span className="shrink-0 rounded-full bg-maroon-50 px-2.5 py-1 text-xs font-semibold text-maroon">
                  {c.orderCount} Orders
                </span>
              </div>

              <div className="space-y-1 text-xs text-ink-muted">
                {(c.placeCity || c.placeState) && (
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                    <span className="truncate">
                      {[c.placeCity, c.placeState].filter(Boolean).join(', ')}
                    </span>
                  </p>
                )}
                <p className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-gold-dark shrink-0" />
                  <span>
                    Joined {new Date(c.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </p>
              </div>

              <div className="border-t border-cream-200 pt-2.5 space-y-1 text-xs">
                <div className="flex justify-between text-ink-muted">
                  <span>Lifetime Spend</span>
                  <strong className="text-ink font-sans tabular-nums">
                    {formatPrice(c.totalSpent)}
                  </strong>
                </div>
                <div className="flex justify-between text-ink-muted">
                  <span>Pending COD Balance</span>
                  <strong
                    className={`font-sans tabular-nums ${
                      c.codRemaining > 0 ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    {formatPrice(c.codRemaining || 0)}
                  </strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Customers;
