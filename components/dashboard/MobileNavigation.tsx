"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { Dialog } from "@base-ui/react/dialog";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useThemePreference, setThemePreference } from "@/components/theme-toggle";
import { MobileWorkspaceLink } from "./MobileWorkspaceLink";
import { cn } from "@/lib/utils";
import { dashboardNav, dashboardSecondaryNav, getDashboardNavItem, userRoleNav } from "./nav";
import styles from "./mobile-navigation.module.css";
import { ThemeGlyph } from "./custom-icons";
import { MenuToggleIcon } from "./MenuToggleIcon";

const themeOptions = [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }, { value: "system", label: "System" }] as const;
export function MobileNavigation({
  open,
  onOpenChange,
  isAdmin,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isAdmin: boolean;
}) {
  const pathname = usePathname();
  const active = getDashboardNavItem(pathname);
  const theme = useThemePreference();
  const accountNav = isAdmin ? [...dashboardSecondaryNav, userRoleNav] : dashboardSecondaryNav;
  const close = () => onOpenChange(false);
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Popup id="dashboard-mobile-navigation" className={styles.popup}>
          <div className={styles.header}>
            <div className="flex w-full items-center justify-between gap-4">
              <MobileWorkspaceLink onClick={close} />
              <Dialog.Title className="sr-only">Navigation menu</Dialog.Title>
              <Dialog.Close aria-label="Close navigation menu" className="grid size-11 shrink-0 place-items-center rounded-full bg-gray-200 text-gray-1100 hover:bg-gray-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><MenuToggleIcon open={open} className="size-5" /></Dialog.Close>
            </div>
          </div>
          <div className={styles.content}>
            <div className="grid w-full gap-5">
              <nav aria-label="Main navigation" className="grid gap-0">
                {dashboardNav.map((item) => {
                  const selected = active.href === item.href;
                  if (item.children) {
                    const isSectionActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                    const isOpen = expandedMenus[item.href] ?? false;

                    return (
                      <div key={item.href} className="flex flex-col">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-label={`${isOpen ? "Collapse" : "Expand"} ${item.label}`}
                          onClick={() => {
                            setExpandedMenus((prev) => ({
                              ...prev,
                              [item.href]: !isOpen,
                            }));
                          }}
                          className={cn(
                            "flex min-h-12 w-full cursor-pointer items-center justify-between rounded-md py-2 text-xl tracking-[-0.01em] text-gray-1200 outline-none hover:text-gray-1100 focus-visible:ring-2 focus-visible:ring-ring text-left transition-colors",
                            isSectionActive ? "font-medium" : "font-normal",
                          )}
                        >
                          <span className="truncate">{item.label}</span>
                          <div className="grid size-8 shrink-0 place-items-center text-gray-1100">
                            <ChevronDown
                              className={cn(
                                "size-5 transition-transform duration-200 ease-out",
                                isOpen ? "rotate-0" : "-rotate-90",
                              )}
                              aria-hidden="true"
                            />
                          </div>
                        </button>
                        {isOpen && (
                          <div className="flex flex-col pb-2">
                          {item.children.map((sub, subIdx) => {
                            const isSubSelected = pathname === sub.href;
                            const isLast = subIdx === item.children!.length - 1;
                            return (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                prefetch={true}
                                onClick={close}
                                aria-current={isSubSelected ? "page" : undefined}
                                className={cn(
                                  "group/sub relative flex h-9 items-center rounded-md pr-2 text-sm tracking-[-0.01em] outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors",
                                  isSubSelected ? "font-semibold text-gray-1200" : "text-gray-1100 hover:text-gray-1200",
                                )}
                              >
                                <svg
                                  width="40"
                                  height="36"
                                  viewBox="0 0 40 36"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="shrink-0 text-[var(--color-border-strong)] dark:text-gray-700"
                                  aria-hidden="true"
                                >
                                  {!isLast && (
                                    <line x1="14" y1="0" x2="14" y2="36" stroke="currentColor" strokeWidth="1.5" />
                                  )}
                                  <path
                                    d={isLast ? "M 14 0 L 14 9 Q 14 18 23 18 L 26 18" : "M 14 9 Q 14 18 23 18 L 26 18"}
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    fill="none"
                                    strokeLinecap="round"
                                  />
                                  {isSubSelected ? (
                                    <>
                                      <rect x="24.5" y="12.5" width="11" height="11" rx="3" className="fill-gray-300/80 dark:fill-gray-800" />
                                      <circle cx="30" cy="18" r="2.5" className="fill-gray-1200 dark:fill-gray-100" />
                                    </>
                                  ) : (
                                    <circle
                                      cx="30"
                                      cy="18"
                                      r="2.75"
                                      className="fill-[var(--color-surface)] stroke-[var(--color-border-strong)] dark:stroke-gray-600 transition-colors group-hover/sub:stroke-gray-1200 dark:group-hover/sub:stroke-gray-300"
                                      strokeWidth="1.5"
                                    />
                                  )}
                                </svg>
                                <span className="truncate">{sub.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }
                return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={true}
                      onClick={close}
                      aria-current={selected ? "page" : undefined}
                      className={cn(
                        "flex min-h-12 items-center rounded-md py-2 text-xl tracking-[-0.01em] text-gray-1200 outline-none hover:text-gray-1100 focus-visible:ring-2 focus-visible:ring-ring",
                        selected ? "font-medium" : "font-normal",
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <section aria-labelledby="mobile-account-heading" className="border-t border-[var(--color-border)] pt-4">
                <h2 id="mobile-account-heading" className="sr-only">Account and help</h2>
                <nav aria-label="Account and help" className="grid gap-0">
                  {accountNav.map((item) => { const Icon = item.icon; return <Link key={item.href} href={item.href} onClick={close} aria-current={active.href === item.href ? "page" : undefined} className={cn("flex min-h-11 items-center gap-3 rounded-md py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring", active.href === item.href ? "font-medium text-gray-1200" : "text-gray-1100 hover:text-gray-1200")}><Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />{item.label}</Link>; })}
                </nav>
              </section>
              <div className="border-t border-[var(--color-border)] pt-4">
                <RadioGroup
                  aria-label="Appearance"
                  value={theme}
                  onValueChange={(value) => {
                    if (value === "light" || value === "dark" || value === "system") setThemePreference(value);
                  }}
                  className="inline-grid grid-cols-3 gap-0.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] p-0.5"
                >
                  {themeOptions.map(({ value, label }) => (
                    <Radio.Root
                      key={value}
                      value={value}
                      aria-label={label}
                      className="flex size-8 cursor-pointer items-center justify-center rounded-full text-gray-1100 outline-none hover:bg-gray-200 data-checked:bg-gray-200 data-checked:text-gray-1200 focus-visible:ring-2 focus-visible:ring-ring transition-colors"
                    >
                      <ThemeGlyph mode={value} className="size-4" aria-hidden="true" />
                    </Radio.Root>
                  ))}
                </RadioGroup>
              </div>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
