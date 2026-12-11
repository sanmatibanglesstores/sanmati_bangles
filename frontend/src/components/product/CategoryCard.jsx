import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getOptimizedImageUrl } from '../../utils/formatPrice';

const CategoryCard = ({ category }) => {
  return (
    <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }}>
      <Link
        to={`/category/${category.slug}`}
        className="group flex flex-col items-center rounded-2xl border border-gold/25 bg-white p-3 sm:p-4 text-center shadow-card hover:border-gold hover:shadow-soft transition-all"
      >
        <div
          className="relative h-20 w-20 sm:h-24 sm:w-24 overflow-hidden rounded-full border-2 border-gold/40 shadow-sm"
          style={{ backgroundColor: category.backgroundColor || '#FAF5EF' }}
        >
          <img
            src={getOptimizedImageUrl(category.image?.url, 300)}
            alt={category.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </div>
        <h3 className="mt-3 font-serif text-base sm:text-lg font-bold text-ink group-hover:text-maroon line-clamp-1">
          {category.name}
        </h3>
      </Link>
    </motion.div>
  );
};

export default CategoryCard;
