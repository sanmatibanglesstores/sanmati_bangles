import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatPrice, getOptimizedImageUrl } from '../../utils/formatPrice';

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  return (
    <div className="flex gap-3 sm:gap-4 rounded-2xl border border-gold/20 bg-white p-3 sm:p-4 shadow-card">
      <Link
        to={`/product/${item.slug || item.productId}`}
        className="h-22 w-22 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-xl bg-cream-100"
      >
        <img
          src={getOptimizedImageUrl(item.image, 240)}
          alt={item.name}
          className="h-full w-full object-cover"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between min-w-0">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/product/${item.slug || item.productId}`}
              className="font-serif text-base sm:text-lg font-bold text-ink hover:text-maroon line-clamp-1"
            >
              {item.name}
            </Link>
            <button
              type="button"
              onClick={() => onRemove(item._id)}
              aria-label="Remove item"
              className="touch-target -mr-2 -mt-2 flex h-9 w-9 items-center justify-center rounded-full text-ink-muted hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <p className="text-xs text-gold-dark font-medium">{item.material}</p>
          {item.variantLabel && (
            <p className="mt-0.5 text-xs text-ink-muted">Option: {item.variantLabel}</p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center rounded-xl border border-cream-200 bg-cream-100/60">
            <button
              type="button"
              onClick={() => onUpdateQuantity(item._id, item.quantity - 1)}
              disabled={item.quantity <= 1}
              aria-label="Decrease quantity"
              className="flex h-9 w-9 items-center justify-center text-maroon disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center text-sm font-semibold text-ink">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQuantity(item._id, item.quantity + 1)}
              disabled={item.quantity >= (item.stock || 50)}
              aria-label="Increase quantity"
              className="flex h-9 w-9 items-center justify-center text-maroon disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="text-right">
            <p className="text-base font-bold text-maroon">
              {formatPrice(item.unitPrice * item.quantity)}
            </p>
            <p className="text-[11px] text-ink-muted">
              {formatPrice(item.unitPrice)} each
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
