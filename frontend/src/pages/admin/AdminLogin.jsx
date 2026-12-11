import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../services/api';
import { isValidPhone } from '../../utils/validators';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const AdminLogin = () => {
  const { login, logout, settings } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidPhone(phone)) return toast.error('Enter valid 10-digit admin mobile number');
    if (!password) return toast.error('Password is required');

    setLoading(true);
    try {
      const user = await login({ phone: phone.trim(), password });
      if (user.role !== 'admin') {
        logout();
        toast.error('Access denied. This account does not have admin permissions.');
        return;
      }
      toast.success('Logged into Admin Panel');
      navigate('/admin', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-maroon-900 px-4">
      <div className="w-full max-w-md rounded-3xl border border-gold/40 bg-cream p-6 sm:p-8 shadow-2xl">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-maroon text-gold-light">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-maroon">Admin Login</h1>
          <p className="mt-1 text-xs text-ink-muted">
            {settings.shopName || 'Avani Jewellers & Sanmati Bangle Stores'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Admin Phone Number"
            type="tel"
            maxLength={10}
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. 9424565963"
          />
          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter admin password"
          />
          <Button type="submit" loading={loading} size="lg" className="w-full">
            Sign In to Admin
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
