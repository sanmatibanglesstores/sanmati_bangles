import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Banknote, Package, ArrowRight } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { useAuth } from '../../hooks/useAuth';
import { formatPrice } from '../../utils/formatPrice';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';

const OrderSuccess = () => {
  const { id } = useParams();
  const location = useLocation();
  const { settings } = useAuth();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);

  useEffect(() => {
    if (!order && id) {
      orderService
        .getOrderById(id)
        .then(setOrder)
        .catch(() => { })
        .finally(() => setLoading(false));
    }
  }, [id, order]);

  if (loading) return <Loader fullPage />;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 text-center">
      <div className="rounded-3xl border border-gold/35 bg-white p-6 sm:p-10 shadow-soft space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-maroon">
          Order Placed Successfully!
        </h1>
        <p className="text-sm text-ink-muted">
          Thank you for shopping with <strong>{settings.shopName || 'Avani Jewellers & Sanmati Bangle Stores'}</strong>. We will confirm and pack your parcel shortly.
        </p>

        {order && (
          <div className="rounded-2xl border border-cream-200 bg-cream p-5 text-left space-y-3">
            <div className="flex items-center justify-between border-b border-cream-200 pb-2.5">
              <span className="text-xs font-medium text-ink-muted">Order Number</span>
              <span className="font-serif text-xl font-bold text-maroon">
                {order.orderNumber}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
                <Banknote className="h-4 w-4 text-gold-dark" />
                Cash to Keep Ready (COD)
              </span>
              <span className="text-xl font-bold text-maroon">
                {formatPrice(order.total)}
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              Delivering to: {order.shippingAddress?.name}, {order.shippingAddress?.city},{' '}
              {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link to={order ? `/my-orders/${order._id}` : '/my-orders'} className="w-full sm:w-auto">
            <Button variant="primary" className="w-full">
              <Package className="h-4 w-4" />
              Track Order Status
            </Button>
          </Link>
          <Link to="/shop" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full">
              Continue Shopping
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
