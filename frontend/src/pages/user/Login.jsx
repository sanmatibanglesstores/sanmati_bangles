import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Phone, Lock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../services/api';
import { isValidPhone } from '../../utils/validators';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const Login = () => {
  const { login, settings } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidPhone(phone)) {
      return toast.error('Please enter a valid 10-digit mobile number');
    }
    if (!password) {
      return toast.error('Please enter your password');
    }

    setLoading(true);
    try {
      const user = await login({ phone: phone.trim(), password });
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'admin' && from === '/') {
        navigate('/admin');
      } else {
        navigate(from, { replace: true });
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-3xl border border-gold/30 bg-white p-6 sm:p-8 shadow-soft">
        <div className="text-center mb-6">
          <h1 className="font-serif text-3xl font-bold text-maroon">Customer Login</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Login with your mobile number to checkout &amp; track orders
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Input
              label="Mobile Number"
              type="tel"
              maxLength={10}
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
            />
            <Phone className="pointer-events-none absolute right-3.5 top-[38px] h-4 w-4 text-ink-muted" />
          </div>

          <div className="relative">
            <Input
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
            <Lock className="pointer-events-none absolute right-3.5 top-[38px] h-4 w-4 text-ink-muted" />
          </div>

          <Button type="submit" loading={loading} size="lg" className="w-full">
            Login
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-ink-muted">
          New to {settings.shopName || 'Avani Jewellers'}?{' '}
          <Link
            to="/register"
            state={{ from }}
            className="font-semibold text-maroon hover:underline"
          >
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
