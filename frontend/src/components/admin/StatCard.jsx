const StatCard = ({ title, value, subtitle, icon: Icon, highlight = false }) => {
  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 shadow-card ${highlight
          ? 'border-gold bg-maroon text-cream'
          : 'border-gold/25 bg-white text-ink'
        }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className={`text-xs font-medium ${highlight ? 'text-gold-light' : 'text-ink-muted'}`}>
            {title}
          </p>
          <p
            className={`mt-1.5 font-sans tabular-nums text-2xl sm:text-3xl font-bold ${highlight ? 'text-white' : 'text-maroon'
              }`}
          >
            {value}
          </p>
          {subtitle && (
            <p className={`mt-1 text-[11px] ${highlight ? 'text-cream/75' : 'text-ink-muted'}`}>
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${highlight ? 'bg-maroon-700 text-gold-light' : 'bg-maroon-50 text-maroon'
              }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
