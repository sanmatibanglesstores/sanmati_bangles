import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ShieldCheck,
  Truck,
  Banknote,
  Award,
  Phone,
  MessageCircle,
  ArrowRight,
} from 'lucide-react';
import { categoryService } from '../../services/categoryService';
import { productService } from '../../services/productService';
import { useAuth } from '../../hooks/useAuth';
import CategoryCard from '../../components/product/CategoryCard';
import FeaturedCarousel from '../../components/product/FeaturedCarousel';
import ProductGrid from '../../components/product/ProductGrid';
import Button from '../../components/common/Button';

const Home = () => {
  const { settings, t } = useAuth();
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [cats, featRes, newRes] = await Promise.all([
          categoryService.getAll(),
          productService.getAll({ featured: true, limit: 8 }),
          productService.getAll({ sort: 'newest', limit: 8 }),
        ]);
        // Only top-level categories in main grid
        setCategories(cats.filter((c) => !c.parentCategory));
        setFeatured(featRes.products || []);
        setNewArrivals(newRes.products || []);
      } catch (err) {
        console.error('Home load error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  return (
    <div className="space-y-12 sm:space-y-16 pb-12">
      {/* HERO BANNER */}
      <section className="relative overflow-hidden bg-gradient-to-br from-maroon-900 via-maroon to-maroon-700 text-cream">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#C9A24A_1px,transparent_1px)] [background-size:22px_22px]" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 space-y-5"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-maroon-900/60 px-3.5 py-1.5 text-xs font-medium text-gold-light">
              <Sparkles className="h-3.5 w-3.5" />
              {t.heroBadge}
            </span>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] text-cream">
              {t.heroTitlePrefix}{' '}
              <span className="text-gold-light">{t.heroTitleAccent}</span>
            </h1>

            <p className="font-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-gold-light/95">
              {t.heroSubtitle}
            </p>

            <p className="max-w-xl text-sm sm:text-base text-cream/85 leading-relaxed">
              {t.heroDescription}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/shop">
                <Button variant="gold" size="lg">
                  {t.shopCollection}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a
                href={`https://wa.me/${settings.whatsappNumber || '919424565963'}?text=${encodeURIComponent(
                  'Namaste! I want to enquire about your jewellery & bangles collection.'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-gold/40 bg-maroon-900/50 px-5 py-3 text-sm font-medium text-cream hover:bg-maroon-900"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                Order / Ask on WhatsApp
              </a>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 border-t border-gold/20 pt-6 max-w-lg">
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-gold-light">25+</p>
                <p className="text-[11px] sm:text-xs text-cream/75">Years of Trust</p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-gold-light">10,000+</p>
                <p className="text-[11px] sm:text-xs text-cream/75">Happy Customers</p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-gold-light">All India</p>
                <p className="text-[11px] sm:text-xs text-cream/75">COD Parcel Delivery</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border-2 border-gold/50 bg-maroon-900 p-2 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1610694955371-d4a3e0ce4b52?w=900&q=85"
                alt="Avani Jewellers Bridal Bangles & Gota Chandi"
                className="aspect-[4/4] w-full rounded-2xl object-cover"
              />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-gold/30 bg-maroon-900/90 backdrop-blur-md p-3.5 text-center">
                <p className="font-serif text-lg font-bold text-gold-light">
                  Guaranteed Quality • Wholesale &amp; Retail
                </p>
                <p className="text-xs text-cream/80">
                  Cash on Delivery across all Indian pincodes
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SHOP BY CATEGORY */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
              Explore Collections
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-maroon">
              Shop by Category
            </h2>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-maroon hover:text-gold-dark">
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {categories.slice(0, 12).map((cat) => (
            <CategoryCard key={cat._id} category={cat} />
          ))}
        </div>
      </section>

      {/* FEATURED 3D CAROUSEL */}
      {featured.length > 0 && (
        <section className="bg-gradient-to-b from-cream-100/70 to-cream py-10 sm:py-14 border-y border-gold/20 overflow-hidden">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
                Handpicked Bestsellers
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-maroon">
                Featured Gota Chandi Collection
              </h2>
            </div>
            <FeaturedCarousel products={featured} />
          </div>
        </section>
      )}

      {/* NEW ARRIVALS */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
              Fresh in Store
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-maroon">
              New Arrivals
            </h2>
          </div>
          <Link to="/shop?sort=newest" className="text-sm font-semibold text-maroon hover:text-gold-dark">
            See More →
          </Link>
        </div>

        <ProductGrid products={newArrivals} loading={loading} />
      </section>

      {/* WHY BUY FROM US */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="rounded-3xl border border-gold/30 bg-white p-6 sm:p-10 shadow-soft">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
              Our Promise
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-maroon">
              Why Families Trust {settings.shopName || 'Avani Jewellers'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: ShieldCheck,
                title: 'Trusted Family Shop',
                desc: 'Serving Indore & customers across India from 75, Shubham Palace with honest pricing.',
              },
              {
                icon: Award,
                title: 'Guaranteed Quality',
                desc: 'Finest Gota Chandi & bridal bangles checked carefully before every parcel dispatch.',
              },
              {
                icon: Truck,
                title: 'Delivery All Over India',
                desc: 'Fast, safe courier & India Post parcel delivery to every city, town & village.',
              },
              {
                icon: Banknote,
                title: 'Cash on Delivery (COD)',
                desc: 'Order with zero advance payment — pay cash to the courier when your parcel arrives.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-cream-200 bg-cream/60 p-5 text-center"
                >
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-maroon text-gold-light">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-maroon">{item.title}</h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-ink-muted leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONTACT STRIP */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 rounded-3xl bg-maroon p-6 sm:p-8 text-cream shadow-soft">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-gold-light">
              Need Help Selecting Bangle Size or Bulk Order?
            </h2>
            <p className="mt-1 text-sm text-cream/80">
              Call {(settings.phones?.length ? settings.phones : ['9424565963', '9407120329']).join(' / ')} — {settings.address || '75, Shubham Palace, Indore (M.P.)'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={`tel:${settings.phones?.[0] || '9424565963'}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-maroon-900 hover:bg-gold-light"
            >
              <Phone className="h-4 w-4" />
              Call Now
            </a>
            <a
              href={`https://wa.me/${settings.whatsappNumber || '919424565963'}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
