"use client";

import { useId, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@base-ui/react/button";
import { cn } from "@/lib/utils";
import { ScoreVisibilityToggle } from "./ScoreVisibility";
import { DashboardSelect } from "./DashboardSelect";
import styles from "./dashboard-table.module.css";

export type SortDirection = "asc" | "desc";

export function DashboardSortButton({
  active,
  direction = "asc",
  label,
  onClick,
}: {
  active: boolean;
  direction?: SortDirection;
  label: string;
  onClick: () => void;
}) {
  const SortIcon = !active ? ArrowUpDown : direction === "asc" ? ArrowUp : ArrowDown;
  const sortLabel = !active
    ? `Sort by ${label}`
    : direction === "asc"
      ? `Sorted by ${label} ascending. Activate to sort descending`
      : `Sorted by ${label} descending. Activate to clear sort`;

  return (
    <Button
      type="button"
      aria-label={sortLabel}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-gray-1100 transition-[background-color,color,scale] duration-150 ease-out hover:bg-gray-200 hover:text-gray-1200 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:active:scale-100",
        active && "bg-gray-200 text-gray-1200",
      )}
    >
      <SortIcon className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
    </Button>
  );
}

export function DashboardSortHeader<T extends string = string>({
  label,
  sortKey,
  currentSortKey,
  direction = "asc",
  onSort,
  className,
  align = "left",
  as: Component = "th",
}: {
  label: ReactNode;
  sortKey: T;
  currentSortKey: T | null;
  direction?: SortDirection;
  onSort: (key: T) => void;
  className?: string;
  align?: "left" | "right" | "center";
  as?: "th" | "div";
}) {
  const active = currentSortKey === sortKey;
  const labelText = typeof label === "string" ? label : sortKey;

  const content = (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap",
        align === "right" && "justify-end",
        align === "center" && "justify-center",
      )}
    >
      <span className="whitespace-nowrap">{label}</span>
      <DashboardSortButton
        active={active}
        direction={direction}
        label={labelText}
        onClick={() => onSort(sortKey)}
      />
    </span>
  );

  if (Component === "div") {
    return (
      <div className={cn("flex min-w-0 items-center gap-1 whitespace-nowrap", className)}>
        {content}
      </div>
    );
  }

  return (
    <th
      scope="col"
      aria-sort={active ? (direction === "asc" ? "ascending" : "descending") : "none"}
      className={cn(
        "whitespace-nowrap px-4 py-2.5 font-medium sm:px-5",
        align === "right" && "text-right",
        align === "center" && "text-center",
        className,
      )}
    >
      {content}
    </th>
  );
}

export function DashboardTable({
  title,
  toolbar,
  footer,
  pagination,
  showScoreToggle = false,
  showTitleDivider = false,
  inlineToolbar = false,
  inlineFooter = false,
  children,
}: {
  title: string;
  toolbar?: ReactNode;
  footer?: ReactNode;
  pagination?: Pagination;
  showScoreToggle?: boolean;
  showTitleDivider?: boolean;
  inlineToolbar?: boolean;
  inlineFooter?: boolean;
  children: ReactNode;
}) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className={styles.frame}>
      <div className="min-w-0 max-w-full rounded-panel bg-gray-background px-0 pt-(--panel-padding) pb-0 shadow-custom">
        <div className={cn("flex items-center justify-between py-2", inlineToolbar ? "gap-2 px-3 sm:gap-3 sm:px-5" : "flex-wrap gap-3 px-5", showTitleDivider && "border-b border-[var(--color-border)]")}>
          <h2 id={headingId} className="min-w-0 text-sm font-medium text-gray-1200">{title}</h2>
          {(toolbar || showScoreToggle) && (
            <div className={cn("flex items-center gap-1", inlineToolbar ? "min-w-0" : "shrink-0")}>
              {showScoreToggle && <ScoreVisibilityToggle />}
              {toolbar}
            </div>
          )}
        </div>

        <div role="region" aria-label={`${title} table, scroll to view more`} tabIndex={0} className={cn("rounded-panel-inner border border-preview-border bg-[var(--color-surface)]", styles.body)}>
          {children}
        </div>

        {footer || pagination ? (
          <div className={cn("flex items-center justify-between py-3", inlineFooter ? "gap-2 px-3 sm:gap-3 sm:px-5" : "flex-wrap gap-3 px-5")}>
            {footer}
            {pagination && <DashboardPagination title={title} {...pagination} />}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function DashboardTableFooter({
  count,
  label,
  suffix,
}: {
  count: number;
  label: string;
  suffix?: ReactNode;
}) {
  return (
    <p className="min-w-0 text-sm text-gray-1100" aria-live="polite">
      <span className="font-medium tabular-nums text-gray-1200">{count}</span> {label}
      {suffix ? <span className="text-gray-900"> · {suffix}</span> : null}
    </p>
  );
}

const pageSizeOptions = ["10", "20", "30", "40", "All"].map((value) => ({ value, label: value }));

type Pagination = {
  page: number;
  pageCount: number;
  pageSize: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: string) => void;
};

export function useDashboardPagination<T>(rows: T[], resetKey: (string | number | null)[]) {
  const key = JSON.stringify(resetKey);
  const [selection, setSelection] = useState({ key, page: 1 });
  const [pageSize, setPageSize] = useState("10");
  if (selection.key !== key) setSelection({ key, page: 1 });
  const limit = pageSize === "All" ? Math.max(1, rows.length) : Number(pageSize);
  const pageCount = Math.max(1, Math.ceil(rows.length / limit));
  const page = selection.key === key ? Math.min(selection.page, pageCount) : 1;
  const pagedRows = pageSize === "All" ? rows : rows.slice((page - 1) * limit, page * limit);

  const pagination: Pagination = {
    page,
    pageCount,
    pageSize,
    onPageChange: (next) => setSelection({ key, page: next }),
    onPageSizeChange: (size) => {
      setPageSize(size);
      setSelection({ key, page: 1 });
    },
  };
  function revealRow(index: number, nextResetKey = resetKey) {
    if (index < 0) return;
    const nextPage = pageSize === "All" ? 1 : Math.floor(index / limit) + 1;
    setSelection({ key: JSON.stringify(nextResetKey), page: nextPage });
  }
  return { pagedRows, pagination, revealRow };
}

const pageButton = "grid size-8 shrink-0 place-items-center rounded-md text-sm tabular-nums text-gray-1100 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";
const pageBorder = "border border-[var(--color-border)] bg-[var(--color-surface)]";

function DashboardPagination({ title, page, pageCount, pageSize, onPageChange, onPageSizeChange }: Pagination & { title: string }) {
  const first = Math.max(1, Math.min(page - 1, pageCount - 2));
  const nearby = Array.from({ length: Math.min(3, pageCount) }, (_, index) => first + index);
  const pages = [...new Set([1, ...nearby, pageCount])];

  return (
    <div className="ms-auto flex shrink-0 items-center justify-end gap-2 sm:gap-3">
      <DashboardSelect compact label="Rows per page" shortLabel="Rows" value={pageSize} options={pageSizeOptions} onChange={onPageSizeChange} />
      {pageCount > 1 && <nav aria-label={`${title} pagination`} className="flex shrink-0 items-center gap-1">
        <Button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => onPageChange(page - 1)} className={cn(pageButton, pageBorder)}>
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Button>
        <span className="whitespace-nowrap px-1 text-xs tabular-nums text-gray-1100 sm:hidden" aria-live="polite">
          <span className="sr-only">Page </span>{page}/{pageCount}
        </span>
        {pages.map((number, index) => (
          <span key={number} className="hidden items-center gap-1 sm:inline-flex">
            {index > 0 && number - pages[index - 1] > 1 && <span aria-hidden="true" className="text-gray-1100">…</span>}
            <Button type="button" aria-label={`Page ${number}`} aria-current={number === page ? "page" : undefined} onClick={() => onPageChange(number)} className={cn(pageButton, number === page && pageBorder)}>
              {number}
            </Button>
          </span>
        ))}
        <Button type="button" aria-label="Next page" disabled={page === pageCount} onClick={() => onPageChange(page + 1)} className={cn(pageButton, pageBorder)}>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </nav>}
    </div>
  );
}
