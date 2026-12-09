export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/80 ${className}`} />;
}

export function CardGridSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <Skeleton className="mb-4 h-44 w-full rounded-xl" />
          <Skeleton className="mb-2 h-4 w-24" />
          <Skeleton className="mb-2 h-6 w-full" />
          <Skeleton className="mb-4 h-4 w-3/4" />
          <div className="flex justify-between pt-2">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-9 w-28 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4">
      <div className="space-y-3">
        <Skeleton className="h-10 w-full rounded-lg" />
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {Array.from({ length: cols }).map((_, cIdx) => (
              <Skeleton key={cIdx} className="h-8 w-full" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
