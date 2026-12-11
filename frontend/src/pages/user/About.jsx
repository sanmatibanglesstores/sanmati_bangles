import { ShieldCheck, Sparkles, Truck, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';

const About = () => {
  const { settings } = useAuth();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-10">
      <div className="rounded-3xl bg-maroon p-8 sm:p-12 text-cream text-center shadow-soft">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-light">
          Our Story
        </p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-bold text-cream">
          {settings.shopName || 'Avani Jewellers & Sanmati Bangle Stores'}
        </h1>
        <p className="mt-3 max-w-2xl mx-auto text-sm sm:text-base text-cream/85">
          {settings.tagline || 'Wholesale & retail sellers of guaranteed jewellery and bangles'} — serving families from {settings.address || '75, Shubham Palace, Indore (M.P.)'} and now delivering across India.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-gold/25 bg-white p-6 shadow-card">
          <Sparkles className="h-7 w-7 text-gold-dark mb-3" />
          <h2 className="font-serif text-xl font-bold text-maroon">Gota Chandi Specialists</h2>
          <p className="mt-2 text-sm text-ink-muted leading-relaxed">
            Our collection focuses on authentic Gota Chandi Payal, Bichhiya, Jhumki, Necklace, and traditional Rajasthani &amp; Malwa bangles.
          </p>
        </div>
        <div className="rounded-2xl border border-gold/25 bg-white p-6 shadow-card">
          <ShieldCheck className="h-7 w-7 text-gold-dark mb-3" />
          <h2 className="font-serif text-xl font-bold text-maroon">Wholesale &amp; Retail Trust</h2>
          <p className="mt-2 text-sm text-ink-muted leading-relaxed">
            Run by Rohit Jain &amp; Dhirendra Jain with fair fixed prices, guaranteed quality, and personal customer care.
          </p>
        </div>
        <div className="rounded-2xl border border-gold/25 bg-white p-6 shadow-card">
          <Truck className="h-7 w-7 text-gold-dark mb-3" />
          <h2 className="font-serif text-xl font-bold text-maroon">Pan-India COD Parcels</h2>
          <p className="mt-2 text-sm text-ink-muted leading-relaxed">
            Every order is securely packed in our Indore store and shipped with courier tracking and Cash on Delivery.
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-gold/25 bg-white p-6 shadow-card">
        <div className="flex items-start gap-3">
          <MapPin className="h-6 w-6 text-maroon shrink-0 mt-0.5" />
          <div>
            <h3 className="font-serif text-xl font-bold text-maroon">Visit Us</h3>
            <p className="text-sm text-ink-muted">{settings.address || '75, Shubham Palace, Indore (M.P.)'}</p>
          </div>
        </div>
        <Link to="/shop">
          <Button size="lg">Explore Collection</Button>
        </Link>
      </div>
    </div>
  );
};

export default About;
