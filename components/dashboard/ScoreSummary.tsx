import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function ScoreSummary({ items, className }: {
  items: readonly { label: string; value: ReactNode }[];
  className: string;
}) {
  return (
    <dl className={cn("grid min-w-0 gap-1 text-xs [overflow-wrap:anywhere] sm:gap-2", className)}>
      {items.map(({ label, value }) => (
        <div key={label} className="grid content-start gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-2 sm:px-2.5">
          <dt className="text-gray-1100">{label}</dt>
          <dd className="font-semibold tabular-nums text-gray-1200">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
