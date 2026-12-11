import { CheckCircle2, Clock, PackageCheck, Truck, Home, XCircle, RotateCcw } from 'lucide-react';

const STANDARD_STEPS = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered'];

const ICONS = {
  Pending: Clock,
  Confirmed: CheckCircle2,
  Packed: PackageCheck,
  Shipped: Truck,
  Delivered: Home,
  Cancelled: XCircle,
  Returned: RotateCcw,
};

const OrderStatusTimeline = ({ currentStatus, statusHistory = [] }) => {
  const isTerminalNegative = currentStatus === 'Cancelled' || currentStatus === 'Returned';
  const currentIdx = STANDARD_STEPS.indexOf(currentStatus);

  return (
    <div className="rounded-2xl border border-gold/25 bg-white p-4 sm:p-5 shadow-card">
      <h3 className="font-serif text-lg font-bold text-maroon mb-4">Order Tracking</h3>

      {!isTerminalNegative ? (
        <div className="flex items-center justify-between gap-1 overflow-x-auto pb-2">
          {STANDARD_STEPS.map((step, idx) => {
            const Icon = ICONS[step];
            const completed = idx <= currentIdx;
            return (
              <div key={step} className="flex flex-1 flex-col items-center text-center min-w-[60px]">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors ${
                    completed
                      ? 'border-maroon bg-maroon text-gold-light'
                      : 'border-cream-200 bg-cream text-ink-muted'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span
                  className={`mt-1.5 text-[11px] font-medium ${
                    completed ? 'text-maroon font-semibold' : 'text-ink-muted'
                  }`}
                >
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">
          {currentStatus === 'Cancelled' ? (
            <XCircle className="h-5 w-5" />
          ) : (
            <RotateCcw className="h-5 w-5" />
          )}
          Order {currentStatus}
        </div>
      )}

      {statusHistory.length > 0 && (
        <div className="mt-4 border-t border-cream-200 pt-3 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Updates
          </p>
          {[...statusHistory].reverse().map((entry, idx) => (
            <div key={idx} className="flex items-start justify-between gap-3 text-xs">
              <div>
                <span className="font-semibold text-ink">{entry.status}</span>
                {entry.note && <p className="text-ink-muted">{entry.note}</p>}
              </div>
              <span className="shrink-0 text-ink-muted">
                {new Date(entry.date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                })}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderStatusTimeline;
