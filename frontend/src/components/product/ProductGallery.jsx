import { useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination } from 'swiper/modules';
import { ZoomIn } from 'lucide-react';
import { getOptimizedImageUrl } from '../../utils/formatPrice';
import Modal from '../common/Modal';
import 'swiper/css';
import 'swiper/css/pagination';

const ProductGallery = ({
  images = [],
  productName = 'Jewellery',
  backgroundColor = '#FAF5EF',
}) => {
  const displayImages =
    images.length > 0
      ? images
      : [{ url: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80' }];

  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  return (
    <div>
      {/* Main Swipeable Gallery */}
      <div
        className="relative overflow-hidden rounded-2xl border border-gold/25 shadow-card"
        style={{ backgroundColor }}
      >
        <Swiper
          modules={[Pagination]}
          pagination={{ clickable: true }}
          onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
          className="aspect-square w-full"
        >
          {displayImages.map((img, idx) => (
            <SwiperSlide key={img.url + idx}>
              <div
                onClick={() => setZoomOpen(true)}
                className="relative h-full w-full cursor-zoom-in"
              >
                <img
                  src={getOptimizedImageUrl(img.url, 900)}
                  alt={`${productName} - view ${idx + 1}`}
                  className={`h-full w-full ${
                    img.isBackgroundRemoved ? 'object-contain p-4' : 'object-cover'
                  }`}
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-maroon shadow hover:bg-white"
          aria-label="Zoom image"
        >
          <ZoomIn className="h-5 w-5" />
        </button>
      </div>

      {/* Thumbnails */}
      {displayImages.length > 1 && (
        <div className="mt-3 flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {displayImages.map((img, idx) => (
            <button
              key={img.url + idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                activeIndex === idx ? 'border-maroon shadow' : 'border-transparent opacity-70'
              }`}
            >
              <img
                src={getOptimizedImageUrl(img.url, 200)}
                alt=""
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Zoom Modal */}
      <Modal
        isOpen={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={productName}
        maxWidth="max-w-3xl"
      >
        <div className="overflow-hidden rounded-xl bg-white">
          <img
            src={getOptimizedImageUrl(displayImages[activeIndex]?.url, 1200)}
            alt={productName}
            className="w-full max-h-[75vh] object-contain"
          />
        </div>
      </Modal>
    </div>
  );
};

export default ProductGallery;
