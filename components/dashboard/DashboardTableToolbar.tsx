"use client";

import { useRef, useState } from "react";
import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import { Menu } from "@base-ui/react/menu";
import { Check, Download, ListFilter, Plus, Search, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import motion from "./dashboard-motion.module.css";

const iconClass = "inline-flex size-8 shrink-0 items-center justify-center rounded-md text-gray-1100 transition-[background-color,color,scale] duration-150 ease-out hover:bg-gray-200 hover:text-gray-1200 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:active:scale-100";
const itemClass = "grid min-h-9 cursor-pointer grid-cols-[1rem_1fr] items-center gap-2 rounded-md px-2.5 text-sm whitespace-nowrap text-gray-1200 outline-none data-highlighted:bg-gray-200 data-checked:font-medium";
const popupClass = "min-w-40 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1 text-gray-1200 shadow-[var(--shadow-md)] outline-none";

type Props = {
  noun: string;
  plural: string;
  query: string;
  onQueryChange: (value: string) => void;
  filter: string;
  filterOptions: { value: string; label: string }[];
  onFilterChange: (value: string) => void;
  onAdd: () => void;
  addOpensDrawer?: boolean;
  addDisabled?: boolean;
  onExport?: () => void;
  onOpenImport?: () => void;
  onImport?: (file: File) => void | Promise<void>;
};

export function DashboardTableToolbar(props: Props) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [error, setError] = useState("");
  const search = useRef<HTMLElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const active = props.filter !== "All";
  return <>
    {searchOpen ? <div className="flex h-8 items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] pr-1 pl-2.5">
      <Input ref={search} aria-label={`Search ${props.plural}`} type="search" value={props.query} onValueChange={props.onQueryChange} placeholder="Search…" className="w-24 min-w-0 bg-transparent text-base text-gray-1200 outline-none sm:w-44 sm:text-sm" />
      <Button aria-label="Close search" onClick={() => { props.onQueryChange(""); setSearchOpen(false); }} className="inline-flex size-6 items-center justify-center rounded-sm text-gray-1100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X className="size-3.5" aria-hidden="true" /></Button>
    </div> : <Button aria-label={`Search ${props.plural}`} className={iconClass} onClick={() => { setSearchOpen(true); requestAnimationFrame(() => search.current?.focus()); }}><Search className="size-3.5" strokeWidth={1.75} aria-hidden="true" /></Button>}
    <Menu.Root>
      <Menu.Trigger aria-label={`Filter ${props.plural}${active ? `, ${props.filter} selected` : ""}`} className={cn(iconClass, active && "bg-gray-200 text-gray-1200")}><ListFilter className="size-3.5" strokeWidth={1.75} aria-hidden="true" /></Menu.Trigger>
      <Menu.Portal><Menu.Positioner side="bottom" align="end" sideOffset={6} collisionPadding={8} className="z-50"><Menu.Popup aria-label={`Filter ${props.plural}`} className={cn(popupClass, motion.menuPopup)}>
        <Menu.RadioGroup value={props.filter} onValueChange={(value) => { if (typeof value === "string") props.onFilterChange(value); }}>
          {props.filterOptions.map(({ value, label }) => <Menu.RadioItem key={value} value={value} className={itemClass}><Menu.RadioItemIndicator className="col-start-1"><Check className="size-3.5" aria-hidden="true" /></Menu.RadioItemIndicator><span className="col-start-2">{label}</span></Menu.RadioItem>)}
        </Menu.RadioGroup>
      </Menu.Popup></Menu.Positioner></Menu.Portal>
    </Menu.Root>
    {props.addOpensDrawer ? (
      <Button type="button" aria-label={`Add ${props.noun}`} aria-haspopup="dialog" disabled={props.addDisabled} className={cn(iconClass, "disabled:opacity-50")} onClick={props.onAdd}>
        <Plus className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
      </Button>
    ) : (
      <Menu.Root>
        <Menu.Trigger aria-label={`Add ${props.noun}`} disabled={props.addDisabled} className={cn(iconClass, props.addDisabled && "opacity-50")}><Plus className="size-3.5" strokeWidth={1.75} aria-hidden="true" /></Menu.Trigger>
        <Menu.Portal><Menu.Positioner side="bottom" align="end" sideOffset={6} collisionPadding={8} className="z-50"><Menu.Popup aria-label={`Add ${props.noun} menu`} className={cn(popupClass, motion.menuPopup)}><Menu.Item className={itemClass} onClick={props.onAdd}><Plus className="size-3.5" strokeWidth={1.75} aria-hidden="true" /><span>Add {props.noun}</span></Menu.Item></Menu.Popup></Menu.Positioner></Menu.Portal>
      </Menu.Root>
    )}
    {props.onExport || props.onImport || props.onOpenImport ? (
      <Menu.Root>
        <Menu.Trigger aria-label={`Import or export ${props.plural}`} className={iconClass}><Download className="size-3.5" strokeWidth={1.75} aria-hidden="true" /></Menu.Trigger>
        <Menu.Portal><Menu.Positioner side="bottom" align="end" sideOffset={6} collisionPadding={8} className="z-50"><Menu.Popup aria-label={`Import or export ${props.plural}`} className={cn(popupClass, motion.menuPopup)}>
          {props.onExport ? <Menu.Item className={itemClass} onClick={props.onExport}><Download className="size-3.5" aria-hidden="true" /><span>Export CSV</span></Menu.Item> : null}
          {(props.onImport || props.onOpenImport) ? <Menu.Item className={itemClass} onClick={props.onOpenImport ?? (() => fileInput.current?.click())}><Upload className="size-3.5" aria-hidden="true" /><span>Import CSV</span></Menu.Item> : null}
        </Menu.Popup></Menu.Positioner></Menu.Portal>
      </Menu.Root>
    ) : null}
    {props.onImport ? (
      <input ref={fileInput} type="file" accept=".csv,text/csv" hidden aria-label={`Choose ${props.noun} CSV file`} onChange={async (event) => {
        const file = event.currentTarget.files?.[0]; event.currentTarget.value = "";
        if (!file || !props.onImport) return;
        try { setError(""); await props.onImport(file); } catch { setError("Could not import this file. Check the CSV format and try again."); }
      }} />
    ) : null}
    <span role="status" className="sr-only">{error}</span>
  </>;
}
