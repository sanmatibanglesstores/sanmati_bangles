import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Search, Edit2, Trash2, Star, X } from 'lucide-react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { getErrorMessage } from '../../services/api';
import { useDebounce } from '../../hooks/useDebounce';
import { formatPrice, getOptimizedImageUrl } from '../../utils/formatPrice';
import Button from '../../components/common/Button';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Loader from '../../components/common/Loader';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [stockFilter, setStockFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    categoryService
      .getAll(true)
      .then(setCategories)
      .catch(() => {});
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await productService.getAll({
        includeInactive: true,
        limit: 50,
        category: selectedCategory || undefined,
        search: debouncedSearch || undefined,
      });
      setProducts(res.products || []);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, selectedCategory]);

  const filteredProducts = products.filter((p) => {
    if (stockFilter === 'in_stock') return p.stock > 0;
    if (stockFilter === 'low_stock') return p.stock > 0 && p.stock <= 5;
    if (stockFilter === 'out_of_stock') return p.stock <= 0;
    if (stockFilter === 'hidden') return !p.isActive;
    return true;
  });

  const handleToggleField = async (product, field) => {
    try {
      const formData = new FormData();
      formData.append(field, String(!product[field]));
      await productService.update(product._id, formData);
      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? { ...p, [field]: !p[field] } : p))
      );
      toast.success('Updated');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await productService.remove(deleteTarget._id);
      setProducts((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      toast.success('Product deleted');
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon">Products</h2>
          <p className="text-xs sm:text-sm text-ink-muted">
            {filteredProducts.length} item{filteredProducts.length === 1 ? '' : 's'} shown
          </p>
        </div>
        <Link to="/admin/products/new">
          <Button>
            <Plus className="h-4 w-4" />
            Add New Product
          </Button>
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product name or material..."
            className="w-full min-h-[44px] rounded-xl border border-cream-200 bg-white pl-10 pr-4 text-sm focus:border-maroon focus:outline-none"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="min-h-[44px] rounded-xl border border-cream-200 bg-white px-3.5 text-sm font-medium text-ink focus:border-maroon focus:outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.parentCategory ? `${cat.parentCategory.name} → ${cat.name}` : cat.name}
            </option>
          ))}
        </select>

        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          className="min-h-[44px] rounded-xl border border-cream-200 bg-white px-3.5 text-sm font-medium text-ink focus:border-maroon focus:outline-none"
        >
          <option value="all">All Availability</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock (1–5)</option>
          <option value="out_of_stock">Out of Stock</option>
          <option value="hidden">Hidden Items</option>
        </select>

        {(selectedCategory || stockFilter !== 'all' || search) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch('');
              setSelectedCategory('');
              setStockFilter('all');
            }}
          >
            <X className="h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      {loading ? (
        <Loader />
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-cream-200 bg-white p-8 text-center text-sm text-ink-muted">
          No products found for this category or filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProducts.map((product) => {
            const primaryImg = product.images?.[0];
            const bgColor =
              product.category?.backgroundColor ||
              product.category?.parentCategory?.backgroundColor ||
              '#FAF5EF';
            return (
            <div
              key={product._id}
              className="flex gap-3 rounded-2xl border border-gold/25 bg-white p-3.5 shadow-card"
            >
              <div
                className="h-24 w-24 shrink-0 overflow-hidden rounded-xl"
                style={{ backgroundColor: bgColor }}
              >
                <img
                  src={getOptimizedImageUrl(primaryImg?.url, 200)}
                  alt={product.name}
                  className={`h-full w-full ${
                    primaryImg?.isBackgroundRemoved ? 'object-contain p-1.5' : 'object-cover'
                  }`}
                />
              </div>
              <div className="flex flex-1 flex-col justify-between min-w-0">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-base font-bold text-ink line-clamp-1">
                      {product.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleToggleField(product, 'isFeatured')}
                      title="Toggle Featured"
                      className="shrink-0"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          product.isFeatured ? 'fill-gold text-gold' : 'text-cream-200'
                        }`}
                      />
                    </button>
                  </div>
                  <p className="text-xs text-ink-muted">
                    {product.category?.name} • Stock: <strong>{product.stock}</strong>
                  </p>
                  <p className="mt-1 text-sm font-bold text-maroon">
                    {formatPrice(product.discountPrice || product.price)}
                  </p>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleField(product, 'isActive')}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      product.isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {product.isActive ? 'Active' : 'Hidden'}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <Link
                      to={`/admin/products/edit/${product._id}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-maroon-50 text-maroon hover:bg-maroon hover:text-cream"
                      aria-label="Edit"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(product)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Product?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmText="Delete"
      />
    </div>
  );
};

export default Products;
