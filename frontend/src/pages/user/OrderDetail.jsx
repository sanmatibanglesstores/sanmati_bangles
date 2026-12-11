import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Truck, Banknote } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { formatPrice, getOptimizedImageUrl } from '../../utils/formatPrice';
import { ORDER_STATUS_COLORS } from '../../utils/constants';
import OrderStatusTimeline from '../../components/order/OrderStatusTimeline';
import Loader from '../../components/common/Loader';

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService
      .getOrderById(id)
      .then(setOrder)
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader fullPage text="Loading order details..." />;

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-serif text-2xl font-bold text-maroon">Order Not Found</h1>
        <Link to="/my-orders" className="mt-4 inline-block text-sm font-semibold text-maroon underline">
          Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-10 space-y-6">
      <Link
        to="/my-orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-maroon hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/25 bg-white p-5 shadow-card">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-maroon">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-ink-muted">
            Placed on {new Date(order.createdAt).toLocaleString('en-IN')}
          </p>
        </div>
        <span
          className={`rounded-full border px-3.5 py-1 text-xs font-semibold ${
            ORDER_STATUS_COLORS[order.orderStatus] || ''
          }`}
        >
          {order.orderStatus}
        </span>
      </div>

      {/* Tracking Timeline */}
      <OrderStatusTimeline
        currentStatus={order.orderStatus}
        statusHistory={order.statusHistory}
      />

      {/* Courier Details if shipped */}
      {(order.courierName || order.trackingNumber) && (
        <div className="rounded-2xl border border-purple-200 bg-purple-50 p-4 flex items-start gap-3">
          <Truck className="h-5 w-5 text-purple-700 mt-0.5 shrink-0" />
          <div className="text-sm text-purple-900">
            <p className="font-semibold">Parcel Dispatched</p>
            {order.courierName && <p>Courier: {order.courierName}</p>}
            {order.trackingNumber && <p>Tracking Number: {order.trackingNumber}</p>}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Shipping Address */}
        <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-2 text-sm">
          <h2 className="font-serif text-lg font-bold text-maroon flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gold-dark" />
            Delivery Address
          </h2>
          <p className="font-semibold text-ink">{order.shippingAddress?.name}</p>
          <p className="text-ink-muted">
            {order.shippingAddress?.house}, {order.shippingAddress?.street}
            {order.shippingAddress?.landmark ? `, ${order.shippingAddress.landmark}` : ''}
          </p>
          <p className="text-ink-muted">
            {order.shippingAddress?.city}, {order.shippingAddress?.state} -{' '}
            {order.shippingAddress?.pincode}
          </p>
          <p className="font-medium text-maroon">
            Phone: {order.shippingAddress?.phone}
            {order.shippingAddress?.alternatePhone
              ? ` / ${order.shippingAddress.alternatePhone}`
              : ''}
          </p>
        </div>

        {/* Payment Summary */}
        <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-2 text-sm">
          <h2 className="font-serif text-lg font-bold text-maroon flex items-center gap-2">
            <Banknote className="h-4 w-4 text-gold-dark" />
            Payment Summary
          </h2>
          <div className="flex justify-between text-ink-muted">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-ink-muted">
            <span>Shipping</span>
            <span>{order.shippingCharge === 0 ? 'FREE' : formatPrice(order.shippingCharge)}</span>
          </div>
          <div className="flex justify-between border-t border-cream-200 pt-2 font-bold text-maroon text-base">
            <span>Total ({order.paymentMethod})</span>
            <span>{formatPrice(order.total)}</span>
          </div>
          <p className="text-xs text-ink-muted pt-1">
            Payment Status: <strong className="text-ink">{order.paymentStatus}</strong>
          </p>
        </div>
      </div>

      {/* Items */}
      <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-3">
        <h2 className="font-serif text-lg font-bold text-maroon">Items Ordered</h2>
        {order.items?.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-3 border-b border-cream-200 last:border-0 pb-3 last:pb-0"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={getOptimizedImageUrl(item.image, 150)}
                alt={item.name}
                className="h-14 w-14 rounded-xl object-cover bg-cream-100 shrink-0"
              />
              <div className="min-w-0">
                <p className="font-medium text-ink truncate">{item.name}</p>
                {item.variantLabel && (
                  <p className="text-xs text-ink-muted">Option: {item.variantLabel}</p>
                )}
                <p className="text-xs text-ink-muted">
                  {formatPrice(item.price)} × {item.quantity}
                </p>
              </div>
            </div>
            <p className="font-bold text-maroon shrink-0">
              {formatPrice(item.price * item.quantity)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderDetail;
