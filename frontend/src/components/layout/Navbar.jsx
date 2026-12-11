import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  User,
  Menu,
  X,
  Search,
  Globe,
  ShieldCheck,
  Phone,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';

const Navbar = () => {
  const { isAuthenticated, isAdmin, user, settings, lang, toggleLang, t } = useAuth();
  const { itemCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${isActive ? 'text-gold-light' : 'text-cream/90 hover:text-gold-light'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-maroon text-cream shadow-md border-b border-gold/20">
      {/* Top announcement strip */}
      <div className="bg-maroon-900 px-3 py-1.5 text-center text-[11px] sm:text-xs text-gold-light flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        <span>✨ {t.allIndiaDelivery} • {t.codAvailable}</span>
        <span className="hidden sm:inline text-cream/60">|</span>
        <span className="hidden sm:inline-flex items-center gap-1 text-cream/85">
          <Phone className="h-3 w-3 text-gold" />
          {(settings.phones?.length ? settings.phones : ['9424565963', '9407120329']).join(' / ')}
        </span>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        {/* Brand */}
        {(() => {
          const fullName = settings.shopName || 'Sanmati Bangle Stores';
          const parts = fullName.split('&');
          const primaryName = parts[0]?.trim() || fullName;
          const secondaryName = parts.length > 1 ? `& ${parts.slice(1).join('&').trim()}` : '';

          return (
            <Link to="/" className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gold/60 bg-maroon-700 shadow-gold">
                <img
                  src="/logo.svg"
                  alt={fullName}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate font-serif text-lg sm:text-xl font-bold leading-tight text-cream">
                  {primaryName}
                </p>
                {secondaryName && (
                  <p className="truncate text-[10px] sm:text-[11px] text-gold-light/90 tracking-wide">
                    {secondaryName}
                  </p>
                )}
              </div>
            </Link>
          );
        })()}

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-6">
          <NavLink to="/" className={navLinkClass}>
            {t.home}
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            {t.shop}
          </NavLink>
          <NavLink to="/my-orders" className={navLinkClass}>
            {t.orders}
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            {t.about}
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            {t.contact}
          </NavLink>
        </nav>

        {/* Desktop Search + Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <form onSubmit={handleSearchSubmit} className="hidden lg:flex items-center relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-56 rounded-full border border-gold/30 bg-maroon-900/70 py-1.5 pl-4 pr-9 text-xs text-cream placeholder:text-cream/50 focus:border-gold focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-2.5 text-gold-light hover:text-white"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Language Toggle */}
          <button
            type="button"
            onClick={toggleLang}
            title="Switch Language (English / Hindi)"
            className="touch-target flex items-center gap-1 rounded-full border border-gold/30 px-2.5 py-1.5 text-xs font-medium text-gold-light hover:bg-maroon-700"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{lang === 'en' ? 'हिं' : 'EN'}</span>
          </button>

          {isAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1 rounded-full bg-gold px-3 py-1.5 text-xs font-semibold text-maroon-900 hover:bg-gold-light"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          {/* Cart */}
          <Link
            to="/cart"
            className="touch-target relative flex items-center justify-center rounded-full p-2 text-cream hover:bg-maroon-700"
            aria-label="Cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold px-1 text-[11px] font-bold text-maroon-900">
                {itemCount}
              </span>
            )}
          </Link>

          {/* Profile / Login */}
          <Link
            to={isAuthenticated ? '/profile' : '/login'}
            className="hidden sm:flex items-center gap-1.5 rounded-full border border-gold/30 px-3 py-1.5 text-xs font-medium text-cream hover:bg-maroon-700"
          >
            <User className="h-4 w-4 text-gold-light" />
            <span className="max-w-[90px] truncate">
              {isAuthenticated ? user?.name?.split(' ')[0] : 'Login'}
            </span>
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="touch-target flex md:hidden items-center justify-center rounded-full p-2 text-cream hover:bg-maroon-700"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gold/20 bg-maroon-900 px-4 py-4 space-y-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full min-h-[44px] rounded-xl border border-gold/30 bg-maroon px-4 pr-10 text-sm text-cream placeholder:text-cream/50 focus:border-gold focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gold-light"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {[
              { to: '/', label: t.home },
              { to: '/shop', label: t.shop },
              { to: '/my-orders', label: t.orders },
              { to: '/about', label: t.about },
              { to: '/contact', label: t.contact },
              { to: isAuthenticated ? '/profile' : '/login', label: isAuthenticated ? t.profile : 'Login / Register' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl bg-maroon/70 px-3.5 text-sm font-medium text-cream hover:bg-maroon-700"
              >
                {item.label}
              </Link>
            ))}
          </div>
          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-gold font-semibold text-maroon-900"
            >
              <ShieldCheck className="h-4 w-4" />
              Open Admin Panel
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
