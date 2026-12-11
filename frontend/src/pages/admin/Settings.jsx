import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';

const Settings = () => {
  const { refreshSettings } = useAuth();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminService
      .getSettings()
      .then((data) =>
        setForm({
          ...data,
          phone1: data?.phones?.[0] || '',
          phone2: data?.phones?.[1] || '',
        })
      )
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanedPhones = [form.phone1, form.phone2]
        .map((p) => (p || '').trim())
        .filter(Boolean);

      const updated = await adminService.updateSettings({
        ...form,
        phones: cleanedPhones,
        shippingCharge: Number(form.shippingCharge || 0),
        freeShippingAbove: Number(form.freeShippingAbove || 0),
        minCodOrderAmount: Number(form.minCodOrderAmount || 0),
      });
      setForm({
        ...updated,
        phone1: updated.phones?.[0] || '',
        phone2: updated.phones?.[1] || '',
      });
      await refreshSettings();
      toast.success('Shop settings saved!');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return <Loader fullPage />;

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-maroon">Shop Settings</h2>
        <p className="text-xs sm:text-sm text-ink-muted">
          Configure shop info, shipping rates, COD &amp; UPI payment flags
        </p>
      </div>

      <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-4">
        <h3 className="font-serif text-xl font-bold text-maroon">Store Details</h3>
        <Input
          label="Shop Name"
          required
          value={form.shopName || ''}
          onChange={(e) => setForm({ ...form, shopName: e.target.value })}
        />
        <Input
          label="Tagline"
          value={form.tagline || ''}
          onChange={(e) => setForm({ ...form, tagline: e.target.value })}
        />
        <Input
          label="Shop Address"
          value={form.address || ''}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Primary Phone Number"
            value={form.phone1 || ''}
            onChange={(e) => setForm({ ...form, phone1: e.target.value })}
            placeholder="e.g. 9424565963"
          />
          <Input
            label="Secondary Phone Number"
            value={form.phone2 || ''}
            onChange={(e) => setForm({ ...form, phone2: e.target.value })}
            placeholder="e.g. 9407120329"
          />
        </div>
        <Input
          label="WhatsApp Number (with 91 country code)"
          value={form.whatsappNumber || ''}
          onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
          placeholder="919424565963"
        />
      </div>

      <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-4">
        <h3 className="font-serif text-xl font-bold text-maroon">Shipping &amp; Payment</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Flat All-India Shipping (₹)"
            type="number"
            min="0"
            value={form.shippingCharge ?? 60}
            onChange={(e) => setForm({ ...form, shippingCharge: e.target.value })}
          />
          <Input
            label="Free Shipping Above (₹)"
            type="number"
            min="0"
            value={form.freeShippingAbove ?? 999}
            onChange={(e) => setForm({ ...form, freeShippingAbove: e.target.value })}
            hint="Set 0 to disable free shipping"
          />
          <Input
            label="Min COD Order Amount (₹)"
            type="number"
            min="0"
            value={form.minCodOrderAmount ?? 0}
            onChange={(e) => setForm({ ...form, minCodOrderAmount: e.target.value })}
          />
        </div>

        <div className="space-y-3 pt-2">
          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={Boolean(form.codEnabled)}
              onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })}
              className="h-5 w-5 accent-maroon"
            />
            Enable Cash on Delivery (COD)
          </label>

          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={Boolean(form.upiEnabled)}
              onChange={(e) => setForm({ ...form, upiEnabled: e.target.checked })}
              className="h-5 w-5 accent-maroon"
            />
            Enable UPI / Online Payment (when OFF, checkout shows &ldquo;Coming Soon&rdquo;)
          </label>
        </div>
      </div>

      <Button type="submit" loading={saving} size="lg">
        Save Settings
      </Button>
    </form>
  );
};

export default Settings;
