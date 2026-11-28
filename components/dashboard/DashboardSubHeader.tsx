"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { dashboardNav } from "./nav";

export function DashboardSubHeader({
  title,
  description,
  meta,
  actions,
  tabs,
  className,
}: {
  title: string;
  description?: string;
  meta?: ReactNode;
  actions?: ReactNode;
  tabs?: { href: string; label: string }[];
  className?: string;
}) {
  const pathname = usePathname();

  const parentSection = dashboardNav.find((item) =>
    item.children && (pathname === item.href || pathname.startsWith(`${item.href}/`))
  );

  const displayTabs = tabs ?? parentSection?.children;

  return (
    <header
      aria-label="Page"
      className={cn(
        "flex flex-col gap-y-3 px-5 pt-[24px] pb-[6px] sm:px-8",
        className,
      )}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="min-w-0 max-w-[40rem]">
          <h1 className="text-[1.5rem] font-semibold leading-tight tracking-[-0.03em] text-gray-1200 text-balance sm:text-[1.75rem]">
            {title}
          </h1>
          {description ? (
            <p className="mt-2 text-sm leading-relaxed text-gray-1100 text-pretty">
              {description}
            </p>
          ) : null}
        </div>

        {(meta || actions) && (
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            {meta ? (
              <div className="text-sm text-gray-1100 tabular-nums">{meta}</div>
            ) : null}
            {actions}
          </div>
        )}
      </div>

      {displayTabs && displayTabs.length > 0 && (
        <nav
          aria-label="Sub-navigation"
          className="mt-1 flex w-full gap-1 overflow-x-auto border-b border-[var(--color-border)] no-scrollbar"
        >
          {displayTabs.map((tab) => {
            const isActive = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                prefetch={true}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "-mb-px inline-flex items-center border-b-2 px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "border-gray-1200 text-gray-1200 font-semibold"
                    : "border-transparent text-gray-1100 hover:border-gray-400 hover:text-gray-1200",
                )}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
