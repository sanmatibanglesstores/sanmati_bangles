/**
 * Formats a number in Indian Rupee (₹) format, e.g. ₹1,250
 */
export const formatPrice = (amount) => {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
};

/**
 * Generates an optimized Cloudinary thumbnail URL if the URL is from Cloudinary.
 */
export const getOptimizedImageUrl = (url, width = 600) => {
  if (!url) return 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&q=80';
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    return url.replace('/upload/', `/upload/w_${width},c_limit,q_auto,f_auto/`);
  }
  return url;
};
