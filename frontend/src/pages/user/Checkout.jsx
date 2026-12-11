import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, Plus, Banknote, Smartphone, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { authService } from '../../services/authService';
import { orderService } from '../../services/orderService';
import { getErrorMessage } from '../../services/api';
import { INDIAN_STATES } from '../../utils/constants';
import { isValidPhone, isValidPincode } from '../../utils/validators';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import CartSummary from '../../components/cart/CartSummary';

const EMPTY_ADDRESS = {
  name: '',
  phone: '',
  alternatePhone: '',
  house: '',
  street: '',
  landmark: '',
  city: '',
  state: '',
  pincode: '',
};

const Checkout = () => {
  const { user, settings, updateUserState } = useAuth();
  const { items, subtotal, shippingCharge, total, clearCart } = useCart();
  const navigate = useNavigate();

  const savedAddresses = user?.addresses || [];
  const [selectedAddressId, setSelectedAddressId] = useState(
    savedAddresses.find((a) => a.isDefault)?._id || savedAddresses[0]?._id || 'new'
  );
  const [newAddress, setNewAddress] = useState({
    ...EMPTY_ADDRESS,
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      navigate('/cart');
    }
  }, [items.length, navigate]);

  // Auto-fill City & State from 6-digit Indian Pincode
  useEffect(() => {
    const pin = newAddress.pincode.trim();
    if (!isValidPincode(pin)) return;

    let cancelled = false;
    const lookupPincode = async () => {
      setPincodeLoading(true);
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
        const data = await res.json();
        const postOffice = data?.[0]?.PostOffice?.[0];
        if (!cancelled && postOffice) {
          setNewAddress((prev) => ({
            ...prev,
            city: postOffice.District || prev.city,
            state: postOffice.State || prev.state,
          }));
        }
      } catch {
        // Silent fallback to manual entry
      } finally {
        if (!cancelled) setPincodeLoading(false);
      }
    };
    lookupPincode();

    return () => {
      cancelled = true;
    };
  }, [newAddress.pincode]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    let shippingAddress = null;
    if (selectedAddressId !== 'new') {
      const found = savedAddresses.find((a) => a._id === selectedAddressId);
      if (found) {
        shippingAddress = {
          name: found.name,
          phone: found.phone,
          alternatePhone: found.alternatePhone || '',
          house: found.house,
          street: found.street,
          landmark: found.landmark || '',
          city: found.city,
          state: found.state,
          pincode: found.pincode,
        };
      }
    } else {
      if (!newAddress.name.trim()) return toast.error('Recipient name is required');
      if (!isValidPhone(newAddress.phone)) return toast.error('Enter a valid 10-digit mobile number');
      if (newAddress.alternatePhone && !isValidPhone(newAddress.alternatePhone)) {
        return toast.error('Alternate phone must be a valid 10-digit number');
      }
      if (!newAddress.house.trim() || !newAddress.street.trim()) {
        return toast.error('House No. and Street / Area are required');
      }
      if (!isValidPincode(newAddress.pincode)) {
        return toast.error('Enter a valid 6-digit pincode');
      }
      if (!newAddress.city.trim() || !newAddress.state.trim()) {
        return toast.error('City and State are required');
      }
      shippingAddress = newAddress;
    }

    setPlacing(true);
    try {
      // Save new address to user profile for future orders
      if (selectedAddressId === 'new') {
        try {
          const addrRes = await authService.addAddress({
            ...shippingAddress,
            isDefault: savedAddresses.length === 0,
          });
          updateUserState({ ...user, addresses: addrRes.addresses });
        } catch {
          // Non-fatal if address save fails
        }
      }

      const order = await orderService.placeOrder({
        shippingAddress,
        paymentMethod,
      });

      await clearCart();
      toast.success('Order placed successfully!');
      navigate(`/order-success/${order._id}`, { state: { order } });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10">
      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-maroon mb-6">
        Checkout &amp; Delivery Address
      </h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Address Section */}
          <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-maroon flex items-center gap-2">
                <MapPin className="h-5 w-5 text-gold-dark" />
                Delivery Address (All India)
              </h2>
              {savedAddresses.length > 0 && selectedAddressId !== 'new' && (
                <button
                  type="button"
                  onClick={() => setSelectedAddressId('new')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-maroon hover:underline"
                >
                  <Plus className="h-4 w-4" />
                  Add New Address
                </button>
              )}
            </div>

            {savedAddresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedAddresses.map((addr) => (
                  <label
                    key={addr._id}
                    className={`cursor-pointer rounded-xl border-2 p-3.5 transition-all ${
                      selectedAddressId === addr._id
                        ? 'border-maroon bg-maroon-50/40'
                        : 'border-cream-200 hover:border-gold'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <input
                        type="radio"
                        name="addressChoice"
                        checked={selectedAddressId === addr._id}
                        onChange={() => setSelectedAddressId(addr._id)}
                        className="mt-1 accent-maroon"
                      />
                      <div className="flex-1 text-xs sm:text-sm">
                        <p className="font-semibold text-ink">{addr.name}</p>
                        <p className="text-ink-muted mt-0.5">
                          {addr.house}, {addr.street}
                          {addr.landmark ? `, ${addr.landmark}` : ''}
                        </p>
                        <p className="text-ink-muted">
                          {addr.city}, {addr.state} - {addr.pincode}
                        </p>
                        <p className="mt-1 font-medium text-maroon">
                          Ph: {addr.phone}
                          {addr.alternatePhone ? ` / ${addr.alternatePhone}` : ''}
                        </p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            {(selectedAddressId === 'new' || savedAddresses.length === 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <Input
                  label="Full Name"
                  required
                  value={newAddress.name}
                  onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                  placeholder="Recipient full name"
                />
                <Input
                  label="Mobile Number"
                  required
                  maxLength={10}
                  value={newAddress.phone}
                  onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                />
                <Input
                  label="Alternate Phone (Optional)"
                  maxLength={10}
                  value={newAddress.alternatePhone}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, alternatePhone: e.target.value })
                  }
                  placeholder="Backup number for courier"
                />
                <Input
                  label="Pincode (6 digits)"
                  required
                  maxLength={6}
                  value={newAddress.pincode}
                  onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                  hint={pincodeLoading ? 'Fetching city & state...' : 'City & State auto-fill on 6-digit pincode'}
                  placeholder="e.g. 452001"
                />
                <Input
                  label="House / Flat / Shop No."
                  required
                  value={newAddress.house}
                  onChange={(e) => setNewAddress({ ...newAddress, house: e.target.value })}
                  placeholder="e.g. 75, Shubham Palace"
                />
                <Input
                  label="Street / Colony / Village"
                  required
                  value={newAddress.street}
                  onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                  placeholder="Colony or Road name"
                />
                <Input
                  label="Landmark (Optional)"
                  value={newAddress.landmark}
                  onChange={(e) => setNewAddress({ ...newAddress, landmark: e.target.value })}
                  placeholder="Near temple, school, etc."
                />
                <Input
                  label="City / District"
                  required
                  value={newAddress.city}
                  onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                  placeholder="City"
                />
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-ink">
                    State / Union Territory <span className="text-rose-600">*</span>
                  </label>
                  <select
                    required
                    value={newAddress.state}
                    onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                    className="w-full min-h-[44px] rounded-xl border border-cream-200 bg-white px-4 py-2.5 text-sm focus:border-maroon focus:outline-none"
                  >
                    <option value="">Select State / UT</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Payment Method Section */}
          <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-3">
            <h2 className="font-serif text-xl font-bold text-maroon">Payment Method</h2>

            {/* COD Option */}
            <label className="flex cursor-pointer items-center justify-between rounded-xl border-2 border-maroon bg-maroon-50/40 p-4">
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="accent-maroon"
                />
                <Banknote className="h-6 w-6 text-maroon" />
                <div>
                  <p className="font-semibold text-ink">Cash on Delivery (COD)</p>
                  <p className="text-xs text-ink-muted">
                    Pay cash to the courier when your parcel is delivered
                  </p>
                </div>
              </div>
              <CheckCircle2 className="h-5 w-5 text-maroon shrink-0" />
            </label>

            {/* UPI Coming Soon */}
            <div
              className={`flex items-center justify-between rounded-xl border p-4 ${
                settings.upiEnabled
                  ? 'border-cream-200 cursor-pointer hover:border-gold'
                  : 'border-cream-200 bg-cream-100/60 opacity-65 cursor-not-allowed'
              }`}
              onClick={() => settings.upiEnabled && setPaymentMethod('UPI')}
            >
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="paymentMethod"
                  disabled={!settings.upiEnabled}
                  checked={paymentMethod === 'UPI'}
                  onChange={() => settings.upiEnabled && setPaymentMethod('UPI')}
                />
                <Smartphone className="h-6 w-6 text-ink-muted" />
                <div>
                  <p className="font-semibold text-ink">UPI / Online Payment</p>
                  <p className="text-xs text-ink-muted">PhonePe, Google Pay, Paytm, Cards</p>
                </div>
              </div>
              {!settings.upiEnabled && (
                <span className="rounded-full bg-gold-50 border border-gold/40 px-2.5 py-1 text-[11px] font-semibold text-gold-dark">
                  Coming Soon
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <CartSummary
            subtotal={subtotal}
            shippingCharge={shippingCharge}
            total={total}
            actionLabel="Place Order (Cash on Delivery)"
            onAction={handlePlaceOrder}
            loading={placing}
          />
        </div>
      </form>
    </div>
  );
};

export default Checkout;
