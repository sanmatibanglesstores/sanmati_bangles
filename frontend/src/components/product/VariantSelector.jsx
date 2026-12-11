const VariantSelector = ({ variants = [], selectedVariant, onSelect, baseStock = 0 }) => {
  if (!variants.length) return null;

  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-ink">
        Select Option / Size:{' '}
        <span className="font-normal text-maroon">
          {selectedVariant?.label || 'Choose one'}
        </span>
      </p>
      <div className="flex flex-wrap gap-2.5">
        {variants.map((variant) => {
          const isSelected = selectedVariant?._id === variant._id;
          const vStock = variant.stock ?? baseStock;
          const outOfStock = vStock <= 0;

          return (
            <button
              key={variant._id || variant.label}
              type="button"
              disabled={outOfStock}
              onClick={() => onSelect(variant)}
              className={`min-h-[44px] rounded-xl border-2 px-4 py-2 text-sm font-medium transition-all ${
                isSelected
                  ? 'border-maroon bg-maroon text-cream shadow-soft'
                  : 'border-cream-200 bg-white text-ink hover:border-gold'
              } ${outOfStock ? 'opacity-40 line-through cursor-not-allowed' : ''}`}
            >
              {variant.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default VariantSelector;
