/** A soft placeholder block shown while content loads. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`skeleton block rounded-full ${className}`} />;
}

/** Placeholder for a card: a short label and a few lines. */
export function SkeletonCard({ label, className = "", lines = 2 }: { label: string; className?: string; lines?: number }) {
  return (
    <section role="status" className={`card-elevated space-y-3.5 p-[18px] ${className}`}>
      <span className="sr-only">{label}</span>
      <Skeleton className="h-3 w-24" />
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={`h-4 ${i === lines - 1 ? "w-2/3" : "w-full"}`} />
      ))}
    </section>
  );
}

/** Placeholder for a list of rows with a round badge, like the surah list. */
export function SkeletonRows({ label, rows = 8 }: { label: string; rows?: number }) {
  return (
    <div role="status" className="card-elevated divide-y divide-[var(--border)]">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex min-h-[64px] items-center gap-3 px-4">
          <Skeleton className="size-9 shrink-0" />
          <span className="flex-1 space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-2.5 w-40" />
          </span>
          <Skeleton className="h-4 w-12" />
        </div>
      ))}
    </div>
  );
}
