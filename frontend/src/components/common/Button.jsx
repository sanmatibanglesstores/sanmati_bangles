import { forwardRef } from 'react';

const VARIANTS = {
  primary: 'bg-maroon text-cream hover:bg-maroon-700 active:scale-[0.98] shadow-soft',
  gold: 'bg-gold text-maroon-900 hover:bg-gold-light active:scale-[0.98] shadow-gold font-semibold',
  outline:
    'border-2 border-maroon text-maroon bg-transparent hover:bg-maroon hover:text-cream active:scale-[0.98]',
  ghost: 'text-maroon hover:bg-maroon-50 active:scale-[0.98]',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 active:scale-[0.98]',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs min-h-[38px]',
  md: 'px-5 py-2.5 text-sm min-h-[44px]',
  lg: 'px-7 py-3.5 text-base min-h-[48px]',
};

const Button = forwardRef(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled = false,
      className = '',
      type = 'button',
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 disabled:opacity-55 disabled:cursor-not-allowed ${
          VARIANTS[variant] || VARIANTS.primary
        } ${SIZES[size] || SIZES.md} ${className}`}
        {...props}
      >
        {loading && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
