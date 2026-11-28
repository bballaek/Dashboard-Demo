export default function DashboardLoading() {
  return (
    <div className="flex flex-col gap-6 p-5 sm:p-8 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex flex-col gap-2">
        <div className="h-7 w-48 rounded-md bg-gray-200/80 dark:bg-gray-800" />
        <div className="h-4 w-72 rounded bg-gray-200/50 dark:bg-gray-800/60" />
      </div>

      {/* Toolbar / Cards Skeleton */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-20 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)]/50 p-4"
          />
        ))}
      </div>

      {/* Main Table Skeleton */}
      <div className="min-h-[340px] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="mb-4 h-9 w-64 rounded-md bg-gray-200/60 dark:bg-gray-800" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-10 w-full rounded-md bg-gray-200/30 dark:bg-gray-800/40"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
