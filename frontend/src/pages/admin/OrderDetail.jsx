import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Copy, Printer, Banknote, Truck, CheckCircle2 } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { adminService } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import { formatPrice, getOptimizedImageUrl } from '../../utils/formatPrice';
import {
  ORDER_STATUSES,
  ORDER_STATUS_COLORS,
  ALLOWED_STATUS_TRANSITIONS,
} from '../../utils/constants';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';

const OrderDetail = () => {
  const { id } = useParams();
  const { settings } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [shipModalOpen, setShipModalOpen] = useState(false);
  const [courierName, setCourierName] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [adminNote, setAdminNote] = useState('');

  useEffect(() => {
    orderService
      .getOrderById(id)
      .then((o) => {
        setOrder(o);
        setCourierName(o.courierName || '');
        setTrackingNumber(o.trackingNumber || '');
        setAdminNote(o.adminNote || '');
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader fullPage />;
  if (!order) return <p className="text-center py-10 text-ink-muted">Order not found.</p>;

  const parcelAddress = `${order.shippingAddress?.name}\n${order.shippingAddress?.house}, ${order.shippingAddress?.street}${order.shippingAddress?.landmark ? `, ${order.shippingAddress.landmark}` : ''
    }\n${order.shippingAddress?.city}, ${order.shippingAddress?.state} - ${order.shippingAddress?.pincode}\nPhone: ${order.shippingAddress?.phone}${order.shippingAddress?.alternatePhone ? ` / ${order.shippingAddress.alternatePhone}` : ''
    }`;

  const copyAddress = () => {
    navigator.clipboard.writeText(parcelAddress);
    toast.success('Full address copied for parcel label!');
  };

  const handleStatusChange = async (newStatus, extra = {}) => {
    if (newStatus === 'Shipped' && !extra.courierName) {
      setShipModalOpen(true);
      return;
    }

    setUpdating(true);
    try {
      const updated = await adminService.updateOrderStatus(order._id, {
        orderStatus: newStatus,
        adminNote,
        ...extra,
      });
      setOrder(updated);
      setShipModalOpen(false);
      toast.success(`Order marked as ${newStatus}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkCodCollected = async () => {
    setUpdating(true);
    try {
      const updated = await adminService.markCodCollected(order._id);
      setOrder(updated);
      toast.success('COD cash marked as Collected!');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUpdating(false);
    }
  };

  const handleSaveNote = async () => {
    setUpdating(true);
    try {
      const updated = await adminService.updateOrderStatus(order._id, { adminNote });
      setOrder(updated);
      toast.success('Admin note saved');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-maroon hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Link>
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Print Packing Slip
        </Button>
      </div>

      {/* Printable Packing Slip Header */}
      <div className="rounded-2xl border border-gold/30 bg-white p-5 shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
              {settings.shopName || 'Avani Jewellers & Sanmati Bangle Stores'} • {settings.address || 'Indore'}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon">
              Order {order.orderNumber}
            </h2>
            <p className="text-xs text-ink-muted">
              Placed: {new Date(order.createdAt).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="text-right">
            <span
              className={`inline-block rounded-full border px-3.5 py-1 text-xs font-semibold ${ORDER_STATUS_COLORS[order.orderStatus] || ''
                }`}
            >
              {order.orderStatus}
            </span>
            <p className="mt-2 text-lg font-bold text-maroon">
              COD Amount: {formatPrice(order.total)}
            </p>
            <p className="text-xs font-medium text-ink-muted">
              Payment: {order.paymentStatus}
            </p>
          </div>
        </div>

        {/* Address + Copy */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-cream-200 bg-cream/50 p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-serif text-lg font-bold text-maroon">
                Customer &amp; Parcel Address
              </h3>
              <button
                type="button"
                onClick={copyAddress}
                className="no-print inline-flex items-center gap-1 rounded-lg bg-white border border-gold/40 px-2.5 py-1 text-xs font-semibold text-maroon hover:bg-maroon-50"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Address
              </button>
            </div>
            <p className="whitespace-pre-line text-sm text-ink leading-relaxed">
              {parcelAddress}
            </p>
          </div>

          <div className="rounded-xl border border-cream-200 bg-cream/50 p-4 space-y-2 text-sm">
            <h3 className="font-serif text-lg font-bold text-maroon">Dispatch &amp; COD</h3>
            <p>
              <strong>Courier:</strong> {order.courierName || 'Not assigned yet'}
            </p>
            <p>
              <strong>Tracking #:</strong> {order.trackingNumber || '—'}
            </p>
            <p>
              <strong>Cash to Collect:</strong>{' '}
              <span className="font-bold text-maroon">{formatPrice(order.total)}</span>
            </p>
            {order.paymentStatus !== 'Collected on Delivery' &&
              order.orderStatus !== 'Cancelled' && (
                <Button
                  size="sm"
                  variant="gold"
                  loading={updating}
                  onClick={handleMarkCodCollected}
                  className="no-print mt-2"
                >
                  <Banknote className="h-4 w-4" />
                  Mark COD as Collected
                </Button>
              )}
          </div>
        </div>
      </div>

      {/* Status Action Buttons (Phone-Friendly Big Buttons) */}
      <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-3 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-xl font-bold text-maroon">Update Order Status</h3>
          {(order.orderStatus === 'Cancelled' || order.orderStatus === 'Returned') && (
            <span className="text-xs font-medium text-rose-600">
              Order is {order.orderStatus} — status cannot be changed further.
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {ORDER_STATUSES.map((st) => {
            const isCurrent = order.orderStatus === st;
            const isAllowed = (ALLOWED_STATUS_TRANSITIONS[order.orderStatus] || []).includes(st);
            return (
              <button
                key={st}
                type="button"
                disabled={updating || isCurrent || !isAllowed}
                onClick={() => handleStatusChange(st)}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${isCurrent
                  ? 'border-maroon bg-maroon text-cream'
                  : isAllowed
                    ? 'border-cream-200 bg-cream/50 text-ink hover:border-gold'
                    : 'border-cream-200 bg-cream-100/60 text-ink-muted/50 opacity-45 cursor-not-allowed'
                  }`}
              >
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Items List */}
      <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-3">
        <h3 className="font-serif text-xl font-bold text-maroon">Items to Pack</h3>
        {order.items?.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-3 border-b border-cream-200 last:border-0 pb-3 last:pb-0"
          >
            <div className="flex items-center gap-3">
              <img
                src={getOptimizedImageUrl(item.image, 120)}
                alt={item.name}
                className="h-14 w-14 rounded-xl object-cover bg-cream-100 no-print"
              />
              <div>
                <p className="font-semibold text-ink">{item.name}</p>
                {item.variantLabel && (
                  <p className="text-xs text-maroon font-medium">Option: {item.variantLabel}</p>
                )}
                <p className="text-xs text-ink-muted">
                  Qty: <strong>{item.quantity}</strong> × {formatPrice(item.price)}
                </p>
              </div>
            </div>
            <p className="font-bold text-maroon">{formatPrice(item.price * item.quantity)}</p>
          </div>
        ))}
        <div className="border-t border-cream-200 pt-3 text-right space-y-1 text-sm">
          <p className="text-ink-muted">Subtotal: {formatPrice(order.subtotal)}</p>
          <p className="text-ink-muted">Shipping: {formatPrice(order.shippingCharge)}</p>
          <p className="text-lg font-bold text-maroon">Total COD: {formatPrice(order.total)}</p>
        </div>
      </div>

      {/* Admin Note */}
      <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-3 no-print">
        <h3 className="font-serif text-lg font-bold text-maroon">Internal Admin Note</h3>
        <textarea
          rows={2}
          value={adminNote}
          onChange={(e) => setAdminNote(e.target.value)}
          placeholder="Private note (e.g., packed in box #2, customer called...)"
          className="w-full rounded-xl border border-cream-200 p-3 text-sm focus:border-maroon focus:outline-none"
        />
        <Button size="sm" variant="outline" onClick={handleSaveNote} loading={updating}>
          <CheckCircle2 className="h-4 w-4" />
          Save Note
        </Button>
      </div>

      {/* Shipped Modal */}
      <Modal
        isOpen={shipModalOpen}
        onClose={() => setShipModalOpen(false)}
        title="Enter Courier & Tracking Details"
      >
        <div className="space-y-4">
          <Input
            label="Courier / Parcel Name"
            required
            value={courierName}
            onChange={(e) => setCourierName(e.target.value)}
            placeholder="e.g. DTDC, Delhivery, India Post, Trackon"
          />
          <Input
            label="Tracking / AWB Number"
            required
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            placeholder="Enter tracking number"
          />
          <Button
            className="w-full"
            loading={updating}
            onClick={() => {
              if (!courierName.trim()) return toast.error('Courier name is required');
              handleStatusChange('Shipped', {
                courierName: courierName.trim(),
                trackingNumber: trackingNumber.trim(),
              });
            }}
          >
            <Truck className="h-4 w-4" />
            Confirm Shipped
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default OrderDetail;
