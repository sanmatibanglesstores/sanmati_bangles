import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { useDebounce } from '../../hooks/useDebounce';
import { useAuth } from '../../hooks/useAuth';
import ProductGrid from '../../components/product/ProductGrid';
import Button from '../../components/common/Button';

const Shop = ({ initialCategorySlug = '' }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t } = useAuth();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchInput, 400);

  const [selectedCategory, setSelectedCategory] = useState(
    initialCategorySlug || searchParams.get('category') || ''
  );
  const [selectedSubCategory, setSelectedSubCategory] = useState(
    searchParams.get('subCategory') || ''
  );
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setSelectedCategory(initialCategorySlug || searchParams.get('category') || '');
    setSelectedSubCategory('');
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCategorySlug]);

  useEffect(() => {
    categoryService.getAll().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await productService.getAll({
          page,
          limit: 12,
          category: selectedCategory || undefined,
          subCategory: selectedSubCategory || undefined,
          search: debouncedSearch || undefined,
          sort,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
        });
        setProducts(res.products || []);
        setPagination(res.pagination || { total: 0, page: 1, pages: 1 });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [page, selectedCategory, selectedSubCategory, debouncedSearch, sort, minPrice, maxPrice]);

  const parentCategories = categories.filter((c) => !c.parentCategory);
  const activeParent = parentCategories.find((c) => c.slug === selectedCategory);
  const subCategories = activeParent
    ? categories.filter(
        (c) => (c.parentCategory?._id || c.parentCategory) === activeParent._id
      )
    : [];

  const handleReset = () => {
    setSearchInput('');
    setSelectedCategory('');
    setSelectedSubCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setPage(1);
    setSearchParams({});
    if (initialCategorySlug) {
      navigate('/shop');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
            Gota Chandi &amp; Bangles
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-maroon">
            {activeParent ? activeParent.name : 'All Jewellery & Bangles'}
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            {pagination.total} {pagination.total === 1 ? 'item' : 'items'} available • Cash on Delivery
          </p>
        </div>

        {/* Search + Sort */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder={t.searchPlaceholder}
              className="w-full min-h-[44px] rounded-xl border border-cream-200 bg-white pl-10 pr-4 text-sm focus:border-maroon focus:outline-none"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="min-h-[44px] rounded-xl border border-cream-200 bg-white px-3 text-sm font-medium text-ink focus:border-maroon focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="touch-target inline-flex items-center gap-1.5 rounded-xl border border-gold/40 bg-white px-3.5 py-2 text-sm font-medium text-maroon hover:bg-maroon-50"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('');
            setSelectedSubCategory('');
            setPage(1);
            navigate('/shop');
          }}
          className={`shrink-0 min-h-[40px] rounded-full px-4 text-sm font-medium transition-colors ${
            !selectedCategory
              ? 'bg-maroon text-cream'
              : 'bg-white border border-cream-200 text-ink hover:border-gold'
          }`}
        >
          All
        </button>
        {parentCategories.map((cat) => (
          <button
            key={cat._id}
            type="button"
            onClick={() => {
              setSelectedCategory(cat.slug);
              setSelectedSubCategory('');
              setPage(1);
              navigate(`/category/${cat.slug}`);
            }}
            className={`shrink-0 min-h-[40px] rounded-full px-4 text-sm font-medium transition-colors ${
              selectedCategory === cat.slug
                ? 'bg-maroon text-cream'
                : 'bg-white border border-cream-200 text-ink hover:border-gold'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Sub-category Pills (for Chudi / Bangles) */}
      {subCategories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-xs font-semibold text-ink-muted shrink-0">Type:</span>
          <button
            type="button"
            onClick={() => {
              setSelectedSubCategory('');
              setPage(1);
            }}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium ${
              !selectedSubCategory
                ? 'bg-gold text-maroon-900 font-semibold'
                : 'bg-cream-100 text-ink hover:bg-cream-200'
            }`}
          >
            All {activeParent?.name}
          </button>
          {subCategories.map((sub) => (
            <button
              key={sub._id}
              type="button"
              onClick={() => {
                setSelectedSubCategory(sub.slug);
                setPage(1);
              }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium ${
                selectedSubCategory === sub.slug
                  ? 'bg-gold text-maroon-900 font-semibold'
                  : 'bg-cream-100 text-ink hover:bg-cream-200'
              }`}
            >
              {sub.name}
            </button>
          ))}
        </div>
      )}

      {/* Price Filter Drawer */}
      {showFilters && (
        <div className="rounded-2xl border border-gold/25 bg-white p-4 shadow-card flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1">Min Price (₹)</label>
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setPage(1);
              }}
              placeholder="e.g. 100"
              className="w-32 min-h-[42px] rounded-xl border border-cream-200 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1">Max Price (₹)</label>
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              placeholder="e.g. 2000"
              className="w-32 min-h-[42px] rounded-xl border border-cream-200 px-3 text-sm"
            />
          </div>
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <X className="h-4 w-4" />
            Reset All
          </Button>
        </div>
      )}

      {/* Product Grid */}
      <ProductGrid products={products} loading={loading} onReset={handleReset} />

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-sm font-medium text-ink-muted">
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
    </div>
  );
};

export default Shop;
