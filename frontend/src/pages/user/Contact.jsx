import { Phone, MapPin, MessageCircle, Clock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const Contact = () => {
  const { settings } = useAuth();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-8">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
          Get in Touch
        </p>
        <h1 className="font-serif text-4xl font-bold text-maroon">
          Contact {settings.shopName || 'Avani Jewellers & Sanmati Bangle Stores'}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Have a question about bangle sizes, wholesale orders, or parcel delivery? Call or WhatsApp us anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-gold/25 bg-white p-6 shadow-card space-y-4">
          <h2 className="font-serif text-2xl font-bold text-maroon">Direct Phone &amp; WhatsApp</h2>
          <div className="space-y-3 text-sm">
            {(settings.phones?.length ? settings.phones : ['9424565963', '9407120329']).map(
              (ph, idx) => (
                <a
                  key={ph + idx}
                  href={`tel:${ph}`}
                  className="flex items-center gap-3 rounded-xl bg-cream p-3.5 hover:bg-maroon-50 transition-colors"
                >
                  <Phone className="h-5 w-5 text-maroon" />
                  <div>
                    <p className="font-semibold text-ink">Contact {idx + 1}</p>
                    <p className="text-maroon font-medium">{ph}</p>
                  </div>
                </a>
              )
            )}
            <a
              href={`https://wa.me/${settings.whatsappNumber || '919424565963'}`}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-500"
            >
              <MessageCircle className="h-5 w-5" />
              Message on WhatsApp
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-gold/25 bg-white p-6 shadow-card space-y-4">
          <h2 className="font-serif text-2xl font-bold text-maroon">Shop Address</h2>
          <div className="flex items-start gap-3 text-sm text-ink-muted">
            <MapPin className="h-5 w-5 text-maroon shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-ink">
                {settings.shopName || 'Avani Jewellers & Sanmati Bangle Stores'}
              </p>
              <p className="mt-1">{settings.address || '75, Shubham Palace, Indore (M.P.)'}</p>
            </div>
          </div>
          <div className="flex items-start gap-3 text-sm text-ink-muted">
            <Clock className="h-5 w-5 text-maroon shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-ink">Store Timings</p>
              <p className="mt-1">Monday – Sunday: 10:30 AM to 8:30 PM</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
