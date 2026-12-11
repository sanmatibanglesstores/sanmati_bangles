import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package } from 'lucide-react';
import { orderService } from '../../services/orderService';
import OrderCard from '../../components/order/OrderCard';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    orderService
      .getMyOrders({ limit: 25 })
      .then((res) => setOrders(res.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader fullPage text="Loading your orders..." />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-10 space-y-6">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-maroon">My Orders</h1>
        <p className="text-sm text-ink-muted">Track your parcels and Cash on Delivery orders</p>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No Orders Yet"
          description="You haven't placed any orders yet. Browse our Gota Chandi collection and order with Cash on Delivery."
          actionLabel="Explore Jewellery"
          onAction={() => navigate('/shop')}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order._id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
