import { Link } from 'react-router-dom';
import { ChevronRight, Truck, Banknote } from 'lucide-react';
import { formatPrice, getOptimizedImageUrl } from '../../utils/formatPrice';
import { ORDER_STATUS_COLORS } from '../../utils/constants';

const OrderCard = ({ order }) => {
  const statusColor = ORDER_STATUS_COLORS[order.orderStatus] || ORDER_STATUS_COLORS.Pending;

  return (
    <Link
      to={`/my-orders/${order._id}`}
      className="block rounded-2xl border border-gold/25 bg-white p-4 sm:p-5 shadow-card hover:shadow-soft transition-all"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-200 pb-3">
        <div>
          <p className="font-serif text-lg font-bold text-maroon">{order.orderNumber}</p>
          <p className="text-xs text-ink-muted">
            Placed on{' '}
            {new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusColor}`}
        >
          {order.orderStatus}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div className="flex -space-x-2 overflow-hidden">
          {order.items?.slice(0, 3).map((item, idx) => (
            <img
              key={idx}
              src={getOptimizedImageUrl(item.image, 120)}
              alt={item.name}
              className="h-12 w-12 rounded-xl border-2 border-white object-cover bg-cream-100"
            />
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink">
            {order.items?.[0]?.name}
            {order.items?.length > 1 ? ` + ${order.items.length - 1} more` : ''}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted">
            <Banknote className="h-3.5 w-3.5 text-gold-dark" />
            {order.paymentMethod} • {order.paymentStatus}
          </p>
        </div>
        <div className="text-right">
          <p className="text-base font-bold text-maroon">{formatPrice(order.total)}</p>
          <span className="inline-flex items-center text-xs font-medium text-gold-dark">
            Details <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>

      {order.courierName && order.orderStatus === 'Shipped' && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-purple-50 px-3 py-2 text-xs text-purple-800">
          <Truck className="h-4 w-4 shrink-0" />
          <span>
            Shipped via <strong>{order.courierName}</strong>
            {order.trackingNumber ? ` • Tracking: ${order.trackingNumber}` : ''}
          </span>
        </div>
      )}
    </Link>
  );
};

export default OrderCard;
