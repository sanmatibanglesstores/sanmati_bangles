const Skeleton = ({ className = 'h-4 w-full' }) => (
  <div className={`animate-pulse rounded-xl bg-cream-200/80 ${className}`} />
);

export const ProductCardSkeleton = () => (
  <div className="rounded-2xl bg-white p-3 shadow-card border border-cream-200/60">
    <Skeleton className="aspect-square w-full rounded-xl" />
    <div className="mt-3 space-y-2">
      <Skeleton className="h-3 w-1/3" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="h-5 w-1/2" />
    </div>
  </div>
);

export default Skeleton;
