import { Sparkles } from 'lucide-react';
import Button from './Button';

const EmptyState = ({
  icon: Icon = Sparkles,
  title = 'Nothing here yet',
  description = '',
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gold/40 bg-white/70 px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-maroon-50 text-maroon">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="font-serif text-2xl font-bold text-maroon">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-ink-muted">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
