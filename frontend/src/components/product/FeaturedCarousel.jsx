import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Navigation, Autoplay } from 'swiper/modules';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { formatPrice, getOptimizedImageUrl } from '../../utils/formatPrice';

import 'swiper/css';
import 'swiper/css/effect-coverflow';

const FeaturedCarousel = ({ products = [] }) => {
  const swiperRef = useRef(null);

  if (!products.length) return null;

  return (
    <div className="relative py-4">
      <Swiper
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        effect="coverflow"
        grabCursor
        centeredSlides
        loop={products.length >= 4}
        slidesPerView={1.35}
        breakpoints={{
          640: { slidesPerView: 2.2 },
          1024: { slidesPerView: 3 },
        }}
        coverflowEffect={{
          rotate: 10,
          stretch: 0,
          depth: 140,
          modifier: 1.5,
          slideShadows: false,
        }}
        autoplay={{ delay: 4000, disableOnInteraction: true }}
        modules={[EffectCoverflow, Navigation, Autoplay]}
        className="!overflow-visible py-6"
      >
        {products.map((product) => {
          const price =
            product.discountPrice && product.discountPrice < product.price
              ? product.discountPrice
              : product.price;

          return (
            <SwiperSlide key={product._id}>
              {({ isActive }) => (
                <Link
                  to={`/product/${product.slug}`}
                  className={`block overflow-hidden rounded-3xl border transition-all duration-300 ${
                    isActive
                      ? 'border-gold bg-white shadow-2xl scale-100'
                      : 'border-gold/25 bg-white/90 shadow-card opacity-85 scale-95'
                  }`}
                >
                  <div
                    className="aspect-[4/4] overflow-hidden"
                    style={{
                      backgroundColor:
                        product.category?.backgroundColor ||
                        product.category?.parentCategory?.backgroundColor ||
                        '#FAF5EF',
                    }}
                  >
                    <img
                      src={getOptimizedImageUrl(product.images?.[0]?.url, 600)}
                      alt={product.name}
                      className={`h-full w-full ${
                        product.images?.[0]?.isBackgroundRemoved
                          ? 'object-contain p-3'
                          : 'object-cover'
                      }`}
                    />
                  </div>
                  <div className="p-4 text-center">
                    <p className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-widest text-gold-dark">
                      <Sparkles className="h-3 w-3" />
                      {product.material || 'Gota Chandi'}
                    </p>
                    <h3 className="mt-1 font-serif text-lg sm:text-xl font-bold text-maroon line-clamp-1">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-base font-semibold text-ink">
                      {formatPrice(price)}
                    </p>
                  </div>
                </Link>
              )}
            </SwiperSlide>
          );
        })}
      </Swiper>

      {/* Prev / Next Arrows */}
      <button
        type="button"
        onClick={() => swiperRef.current?.slidePrev()}
        aria-label="Previous featured item"
        className="touch-target absolute left-1 sm:left-4 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-white/95 text-maroon shadow-lg hover:bg-maroon hover:text-cream transition-colors"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => swiperRef.current?.slideNext()}
        aria-label="Next featured item"
        className="touch-target absolute right-1 sm:right-4 top-1/2 z-20 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-white/95 text-maroon shadow-lg hover:bg-maroon hover:text-cream transition-colors"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
};

export default FeaturedCarousel;
