import { Link } from 'react-router-dom';
import { X, Copy, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatPrice } from '../../utils/formatPrice';
import Button from '../common/Button';

const OrderDetailsDrawer = ({ order, onClose }) => {
  if (!order) return null;

  const fullAddress = `${order.shippingAddress?.name}\n${order.shippingAddress?.house}, ${order.shippingAddress?.street}${
    order.shippingAddress?.landmark ? `, ${order.shippingAddress.landmark}` : ''
  }\n${order.shippingAddress?.city}, ${order.shippingAddress?.state} - ${order.shippingAddress?.pincode}\nPh: ${order.shippingAddress?.phone}${
    order.shippingAddress?.alternatePhone ? ` / ${order.shippingAddress.alternatePhone}` : ''
  }`;

  const copyAddress = () => {
    navigator.clipboard.writeText(fullAddress);
    toast.success('Parcel address copied!');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-ink/50" onClick={onClose} />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-cream shadow-2xl">
        <div className="flex items-center justify-between border-b border-cream-200 bg-white px-5 py-4">
          <div>
            <h3 className="font-serif text-xl font-bold text-maroon">{order.orderNumber}</h3>
            <p className="text-xs text-ink-muted">{order.orderStatus}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="touch-target rounded-full p-2 text-ink-muted hover:bg-maroon-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-sm">
          <div className="rounded-xl bg-white p-4 border border-gold/25">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-maroon">Parcel Address</span>
              <button
                type="button"
                onClick={copyAddress}
                className="inline-flex items-center gap-1 text-xs font-semibold text-maroon hover:underline"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Address
              </button>
            </div>
            <p className="whitespace-pre-line text-xs text-ink-muted leading-relaxed">
              {fullAddress}
            </p>
          </div>

          <div className="rounded-xl bg-white p-4 border border-gold/25 space-y-2">
            <p className="font-semibold text-maroon">Items ({order.items?.length})</p>
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between text-xs">
                <span>
                  {item.name} {item.variantLabel ? `(${item.variantLabel})` : ''} × {item.quantity}
                </span>
                <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
            <div className="border-t border-cream-200 pt-2 flex justify-between font-bold text-maroon">
              <span>COD Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="border-t border-cream-200 bg-white p-4">
          <Link to={`/admin/orders/${order._id}`} onClick={onClose}>
            <Button className="w-full">
              Open Full Order &amp; Update Status
              <ExternalLink className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsDrawer;
