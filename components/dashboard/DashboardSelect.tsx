"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import motion from "./dashboard-motion.module.css";
import styles from "./score-entry.module.css";

export function DashboardSelect({ label, shortLabel, value, options, onChange, disabled = false, compact = false }: {
  disabled?: boolean;
  compact?: boolean;
  label: string;
  shortLabel?: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return <div className={cn("min-w-0 gap-1.5", compact ? "flex items-center" : "grid")}>
    <Select.Root disabled={disabled} items={options} value={value} onValueChange={(next) => { if (next !== null && next !== value) onChange(next); }}>
      <Select.Label className="whitespace-nowrap text-sm text-gray-1100">
        {shortLabel ? <><span className="sr-only sm:not-sr-only">{label}</span><span className="sm:hidden" aria-hidden="true">{shortLabel}</span></> : label}
      </Select.Label>
      <Select.Trigger className={cn("inline-flex min-w-0 items-center justify-between rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] text-sm text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring", compact ? "h-8 min-w-16 gap-2 px-2" : "h-10 w-full gap-4 px-3")}>
        <Select.Value className="truncate" /><Select.Icon className={styles.selectIcon}><ChevronDown className="size-3.5" aria-hidden="true" /></Select.Icon>
      </Select.Trigger>
      <Select.Portal><Select.Positioner sideOffset={6} alignItemWithTrigger={false} collisionPadding={8} className="z-50"><Select.Popup className={cn("min-w-[var(--anchor-width)] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1 shadow-[var(--shadow-md)] outline-none", motion.menuPopup)}><Select.List className="max-h-64 overflow-y-auto overscroll-contain">
        {options.map((option) => <Select.Item key={option.value} value={option.value} className="grid min-h-9 cursor-pointer grid-cols-[1rem_1fr] items-center gap-2 rounded-md px-2.5 text-sm text-gray-1200 outline-none data-highlighted:bg-gray-200"><Select.ItemIndicator><Check className="size-3.5" aria-hidden="true" /></Select.ItemIndicator><Select.ItemText className="col-start-2">{option.label}</Select.ItemText></Select.Item>)}
      </Select.List></Select.Popup></Select.Positioner></Select.Portal>
    </Select.Root>
  </div>;
}

