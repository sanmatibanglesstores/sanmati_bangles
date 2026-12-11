import { useState } from 'react';
import toast from 'react-hot-toast';
import { LogOut, MapPin, Trash2, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/authService';
import { getErrorMessage } from '../../services/api';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const Profile = () => {
  const { user, logout, updateUserState } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authService.updateProfile({ name, email });
      updateUserState(res.user);
      toast.success('Profile updated');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const res = await authService.deleteAddress(addressId);
      updateUserState({ ...user, addresses: res.addresses });
      toast.success('Address removed');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-maroon">My Profile</h1>
          <p className="text-sm text-ink-muted">Phone: {user?.phone}</p>
        </div>
        <Button variant="outline" size="sm" onClick={logout}>
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-4"
      >
        <h2 className="font-serif text-xl font-bold text-maroon flex items-center gap-2">
          <User className="h-5 w-5 text-gold-dark" />
          Account Details
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Email (Optional)"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <Button type="submit" loading={saving}>
          Save Changes
        </Button>
      </form>

      {/* Saved Addresses */}
      <div className="rounded-2xl border border-gold/25 bg-white p-5 shadow-card space-y-4">
        <h2 className="font-serif text-xl font-bold text-maroon flex items-center gap-2">
          <MapPin className="h-5 w-5 text-gold-dark" />
          Saved Delivery Addresses
        </h2>

        {!user?.addresses?.length ? (
          <p className="text-sm text-ink-muted">
            No saved addresses yet. You can add one during checkout.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {user.addresses.map((addr) => (
              <div
                key={addr._id}
                className="relative rounded-xl border border-cream-200 bg-cream/50 p-4 text-sm"
              >
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(addr._id)}
                  className="absolute right-2.5 top-2.5 rounded-full p-1.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Delete address"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <p className="font-semibold text-ink pr-6">{addr.name}</p>
                <p className="text-ink-muted text-xs mt-1">
                  {addr.house}, {addr.street}
                  {addr.landmark ? `, ${addr.landmark}` : ''}
                </p>
                <p className="text-ink-muted text-xs">
                  {addr.city}, {addr.state} - {addr.pincode}
                </p>
                <p className="mt-1.5 text-xs font-medium text-maroon">Ph: {addr.phone}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
