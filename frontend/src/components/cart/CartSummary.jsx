import { Truck, Banknote } from 'lucide-react';
import { formatPrice } from '../../utils/formatPrice';
import { useAuth } from '../../hooks/useAuth';
import Button from '../common/Button';

const CartSummary = ({
  subtotal,
  shippingCharge,
  total,
  actionLabel = 'Proceed to Checkout',
  onAction,
  loading = false,
  disabled = false,
}) => {
  const { settings } = useAuth();
  const freeAbove = settings.freeShippingAbove || 0;
  const amountForFreeShipping = freeAbove > 0 && subtotal < freeAbove ? freeAbove - subtotal : 0;

  return (
    <div className="rounded-2xl border border-gold/30 bg-white p-5 shadow-card space-y-4">
      <h3 className="font-serif text-xl font-bold text-maroon border-b border-cream-200 pb-3">
        Order Summary
      </h3>

      <div className="space-y-2.5 text-sm">
        <div className="flex justify-between text-ink-muted">
          <span>Items Subtotal</span>
          <span className="font-medium text-ink">{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between text-ink-muted">
          <span>All-India Parcel Shipping</span>
          <span className="font-medium text-ink">
            {shippingCharge === 0 ? (
              <span className="text-emerald-700 font-semibold">FREE</span>
            ) : (
              formatPrice(shippingCharge)
            )}
          </span>
        </div>

        {amountForFreeShipping > 0 && (
          <p className="rounded-xl bg-gold-50 px-3 py-2 text-xs text-gold-dark border border-gold/25">
            Add <strong>{formatPrice(amountForFreeShipping)}</strong> more for FREE All-India delivery!
          </p>
        )}

        <div className="border-t border-cream-200 pt-3 flex justify-between items-center">
          <span className="text-base font-bold text-ink">Total Payable</span>
          <span className="text-xl font-bold text-maroon">{formatPrice(total)}</span>
        </div>
      </div>

      <div className="space-y-2 rounded-xl bg-cream p-3 text-xs text-ink-muted">
        <div className="flex items-center gap-2 text-maroon font-medium">
          <Banknote className="h-4 w-4 text-gold-dark" />
          <span>Cash on Delivery (COD) Available</span>
        </div>
        <div className="flex items-center gap-2">
          <Truck className="h-4 w-4 text-gold-dark" />
          <span>Safe parcel delivery all over India</span>
        </div>
      </div>

      {onAction && (
        <Button
          onClick={onAction}
          loading={loading}
          disabled={disabled}
          className="w-full"
          size="lg"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default CartSummary;
