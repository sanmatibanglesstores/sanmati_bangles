const VARIANTS = {
  gold: 'bg-gold-50 text-gold-dark border-gold/30',
  maroon: 'bg-maroon-50 text-maroon border-maroon/20',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
  neutral: 'bg-cream-100 text-ink-muted border-cream-200',
};

const Badge = ({ children, variant = 'gold', className = '' }) => {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        VARIANTS[variant] || VARIANTS.gold
      } ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
