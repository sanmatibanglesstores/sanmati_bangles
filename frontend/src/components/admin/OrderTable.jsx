import { Link } from 'react-router-dom';
import { Eye, Banknote } from 'lucide-react';
import { formatPrice } from '../../utils/formatPrice';
import { ORDER_STATUS_COLORS } from '../../utils/constants';

const OrderTable = ({ orders = [], onQuickSelect }) => {
  return (
    <div className="space-y-3">
      {/* Mobile Card List */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {orders.map((order) => (
          <div
            key={order._id}
            onClick={() => onQuickSelect && onQuickSelect(order)}
            className="rounded-2xl border border-gold/25 bg-white p-4 shadow-card space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-serif text-lg font-bold text-maroon">
                {order.orderNumber}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                  ORDER_STATUS_COLORS[order.orderStatus] || ''
                }`}
              >
                {order.orderStatus}
              </span>
            </div>
            <div className="text-sm">
              <p className="font-semibold text-ink">{order.shippingAddress?.name}</p>
              <p className="text-xs text-ink-muted">
                {order.shippingAddress?.phone} • {order.shippingAddress?.city},{' '}
                {order.shippingAddress?.state}
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-cream-200 pt-2">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted">
                <Banknote className="h-3.5 w-3.5 text-gold-dark" />
                {order.paymentStatus}
              </span>
              <span className="text-base font-bold text-maroon">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-gold/25 bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-cream-200 bg-cream text-xs uppercase text-ink-muted">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Destination</th>
              <th className="px-4 py-3">COD Amount</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-200">
            {orders.map((order) => (
              <tr key={order._id} className="hover:bg-cream/40">
                <td className="px-4 py-3.5 font-semibold text-maroon">
                  {order.orderNumber}
                  <p className="text-[11px] font-normal text-ink-muted">
                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </td>
                <td className="px-4 py-3.5">
                  <p className="font-medium text-ink">{order.shippingAddress?.name}</p>
                  <p className="text-xs text-ink-muted">{order.shippingAddress?.phone}</p>
                </td>
                <td className="px-4 py-3.5 text-xs text-ink-muted">
                  {order.shippingAddress?.city}, {order.shippingAddress?.state}
                </td>
                <td className="px-4 py-3.5 font-bold text-ink">
                  {formatPrice(order.total)}
                </td>
                <td className="px-4 py-3.5 text-xs">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-medium ${
                      order.paymentStatus === 'Collected on Delivery'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {order.paymentStatus}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      ORDER_STATUS_COLORS[order.orderStatus] || ''
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <Link
                    to={`/admin/orders/${order._id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-maroon-50 px-3 py-1.5 text-xs font-semibold text-maroon hover:bg-maroon hover:text-cream"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Manage
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderTable;
