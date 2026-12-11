import { Link } from 'react-router-dom';
import { MapPin, Phone, Truck, Banknote, MessageCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const Footer = () => {
  const { settings } = useAuth();

  return (
    <footer className="bg-maroon-900 text-cream/90 border-t border-gold/30 pb-20 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand & Tagline */}
        <div>
          <h3 className="font-serif text-2xl font-bold text-gold-light">
            {settings.shopName || 'Avani Jewellers & Sanmati Bangle Stores'}
          </h3>
          <p className="mt-2 text-sm text-cream/75 leading-relaxed">
            {settings.tagline || 'Wholesale & retail sellers of guaranteed jewellery and bangles'}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-maroon px-3 py-1 text-xs text-gold-light">
              <Truck className="h-3.5 w-3.5" />
              Delivery All Over India
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-maroon px-3 py-1 text-xs text-gold-light">
              <Banknote className="h-3.5 w-3.5" />
              Cash on Delivery
            </span>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-serif text-lg font-semibold text-gold-light">Quick Links</h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/shop" className="hover:text-gold-light transition-colors">
                All Jewellery &amp; Bangles
              </Link>
            </li>
            <li>
              <Link to="/category/payal" className="hover:text-gold-light transition-colors">
                Gota Chandi Payal
              </Link>
            </li>
            <li>
              <Link to="/category/chudi-bangles" className="hover:text-gold-light transition-colors">
                Chudi &amp; Bridal Bangles
              </Link>
            </li>
            <li>
              <Link to="/my-orders" className="hover:text-gold-light transition-colors">
                Track My Order
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-gold-light transition-colors">
                About Our Shop
              </Link>
            </li>
          </ul>
        </div>

        {/* Store Address */}
        <div>
          <h4 className="font-serif text-lg font-semibold text-gold-light">Visit Our Store</h4>
          <div className="mt-3 flex items-start gap-2.5 text-sm text-cream/80">
            <MapPin className="h-4 w-4 shrink-0 text-gold mt-0.5" />
            <span>{settings.address || '75, Shubham Palace, Indore (M.P.)'}</span>
          </div>
          <p className="mt-3 text-xs text-cream/65">
            Trusted family jewellery &amp; bangle store in Indore. Parcels dispatched daily across India.
          </p>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-serif text-lg font-semibold text-gold-light">Contact &amp; Orders</h4>
          <ul className="mt-3 space-y-2.5 text-sm">
            {(settings.phones?.length ? settings.phones : ['9424565963', '9407120329']).map(
              (ph, idx) => (
                <li key={ph + idx} className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-gold" />
                  <a href={`tel:${ph}`} className="hover:text-gold-light">
                    {ph}
                  </a>
                </li>
              )
            )}
            <li>
              <a
                href={`https://wa.me/${settings.whatsappNumber || '919424565963'}`}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gold/15 px-4 py-4 text-center text-xs text-cream/60">
        © {new Date().getFullYear()} {settings.shopName || 'Avani Jewellers & Sanmati Bangle Stores'}. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
