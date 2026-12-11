import { forwardRef } from 'react';

const Input = forwardRef(
  ({ label, error, hint, className = '', id, required, ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-sm font-medium text-ink"
          >
            {label}
            {required && <span className="ml-0.5 text-rose-600">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`w-full min-h-[44px] rounded-xl border bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 transition-colors focus:border-maroon focus:outline-none focus:ring-2 focus:ring-maroon/15 ${
            error ? 'border-rose-500' : 'border-cream-200'
          } ${className}`}
          {...props}
        />
        {hint && !error && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
        {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
