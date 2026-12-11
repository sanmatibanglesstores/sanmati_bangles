import { Link } from 'react-router-dom';
import { ShoppingBag, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatPrice, getOptimizedImageUrl } from '../../utils/formatPrice';
import { useCart } from '../../hooks/useCart';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price;

  const displayPrice = hasDiscount ? product.discountPrice : product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const defaultVariant = product.variants?.length ? product.variants[0] : null;
  const isOutOfStock =
    product.variants?.length > 0
      ? product.variants.every((v) => (v.stock ?? product.stock) <= 0)
      : product.stock <= 0;

  const bgColor =
    product.category?.backgroundColor ||
    product.category?.parentCategory?.backgroundColor ||
    '#FAF5EF';
  const primaryImg = product.images?.[0];

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, defaultVariant, 1);
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-gold/20 bg-white shadow-card hover:shadow-soft transition-shadow"
    >
      <Link
        to={`/product/${product.slug}`}
        className="relative aspect-square overflow-hidden"
        style={{ backgroundColor: bgColor }}
      >
        <img
          src={getOptimizedImageUrl(primaryImg?.url, 500)}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
            primaryImg?.isBackgroundRemoved ? 'object-contain p-2.5' : 'object-cover'
          }`}
        />
        {hasDiscount && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-maroon px-2.5 py-0.5 text-[11px] font-semibold text-gold-light shadow">
            {discountPercent}% OFF
          </span>
        )}
        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/45 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-rose-700">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-gold-dark">
          <Sparkles className="h-3 w-3" />
          {product.material || 'Gota Chandi'}
        </p>

        <Link to={`/product/${product.slug}`} className="mt-1 flex-1">
          <h3 className="line-clamp-2 font-serif text-base sm:text-lg font-bold text-ink group-hover:text-maroon transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2.5 flex items-end justify-between gap-2">
          <div>
            <span className="text-base sm:text-lg font-bold text-maroon">
              {formatPrice(displayPrice)}
            </span>
            {hasDiscount && (
              <span className="ml-1.5 text-xs text-ink-muted line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} to cart`}
            className="touch-target flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-maroon-50 text-maroon hover:bg-maroon hover:text-cream disabled:opacity-40 transition-colors"
          >
            <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
