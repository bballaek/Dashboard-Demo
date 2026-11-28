"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronRight, ChevronUp, Settings, UserRound } from "lucide-react";
import { ScrollArea } from "@base-ui/react/scroll-area";
import { Menu } from "@base-ui/react/menu";
import { dashboardConfig } from "@/lib/dashboard-config";
import { cn } from "@/lib/utils";
import { dashboardNav, getDashboardNavItem, userRoleNav } from "./nav";
import motion from "./dashboard-motion.module.css";
import styles from "./dashboard-shell.module.css";

const menuItemClass =
  "flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm text-gray-1200 outline-none select-none data-highlighted:bg-gray-200";

export function DashboardSidebar({
  open,
  isAdmin,
  shortName,
  initials,
}: {
  open: boolean;
  isAdmin: boolean;
  shortName: string;
  initials: string;
}) {
  const pathname = usePathname();
  const active = getDashboardNavItem(pathname);
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({
    "/Dashboard/group": true,
  });

  return (
    <aside
      id="dashboard-sidebar"
      className={cn(styles.sidebar, open ? styles.sidebarOpen : styles.sidebarClosed)}
      aria-hidden={!open}
      inert={!open ? true : undefined}
    >
      <div className={styles.sidebarInner}>
        <div className="flex h-12 shrink-0 items-center">
          <Link
            href="/Dashboard"
            prefetch={true}
            className="flex min-w-0 flex-1 items-center rounded-md px-2.5 py-1 text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="truncate text-body font-medium tracking-[-0.01em]">
              {dashboardConfig.name}
            </span>
          </Link>
        </div>

        <ScrollArea.Root className={styles.sidebarScrollArea}>
          <ScrollArea.Viewport className={styles.sidebarViewport}>
            <nav className="mt-1 flex flex-col gap-0.5" aria-label="Dashboard">
              {dashboardNav.map((item) => {
                const Icon = item.icon;
                const isActive = item.href === active.href;

                if (item.children) {
                  const isSectionActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  const isOpen = expandedMenus[item.href] ?? isSectionActive;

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
                          "group flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-[background-color,color] duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          isSectionActive
                            ? "font-medium text-gray-1200 bg-gray-200/40"
                            : "text-gray-1100 hover:bg-gray-200/70 hover:text-gray-1200",
                        )}
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                          <span className="truncate">{item.label}</span>
                        </div>
                        <div className="grid size-6 shrink-0 place-items-center text-gray-1100 group-hover:text-gray-1200">
                          <ChevronDown
                            className={cn(
                              "size-3.5 transition-transform duration-200 ease-out",
                              isOpen ? "rotate-0" : "-rotate-90",
                            )}
                            aria-hidden="true"
                          />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="flex flex-col">
                          {item.children.map((sub, subIdx) => {
                            const isSubActive = pathname === sub.href;
                            const isLast = subIdx === item.children!.length - 1;

                            return (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                prefetch={true}
                                aria-current={isSubActive ? "page" : undefined}
                                className={cn(
                                  "group/sub relative flex h-8 items-center rounded-md pr-2 text-xs transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                  isSubActive
                                    ? "font-medium text-gray-1200"
                                    : "text-gray-1100 hover:text-gray-1200",
                                )}
                              >
                                {/* Curved branch tree connector matching reference image */}
                                <svg
                                  width="44"
                                  height="32"
                                  viewBox="0 0 44 32"
                                  fill="none"
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="shrink-0 text-[var(--color-border-strong)] dark:text-gray-700"
                                  aria-hidden="true"
                                >
                                  {/* Vertical trunk line: continues down if not last item */}
                                  {!isLast && (
                                    <line
                                      x1="18"
                                      y1="0"
                                      x2="18"
                                      y2="32"
                                      stroke="currentColor"
                                      strokeWidth="1.5"
                                    />
                                  )}

                                  {/* Curved branch path: starts top, curves 90° right, extends to node */}
                                  <path
                                    d={
                                      isLast
                                        ? "M 18 0 L 18 7 Q 18 16 27 16 L 30 16"
                                        : "M 18 7 Q 18 16 27 16 L 30 16"
                                    }
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    fill="none"
                                    strokeLinecap="round"
                                  />

                                  {/* Node: filled dot with soft badge when active, open ring when inactive */}
                                  {isSubActive ? (
                                    <>
                                      <rect
                                        x="28.5"
                                        y="10.5"
                                        width="11"
                                        height="11"
                                        rx="3"
                                        className="fill-gray-300/80 dark:fill-gray-800"
                                      />
                                      <circle
                                        cx="34"
                                        cy="16"
                                        r="2.5"
                                        className="fill-gray-1200 dark:fill-gray-100"
                                      />
                                    </>
                                  ) : (
                                    <circle
                                      cx="34"
                                      cy="16"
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
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-[background-color,color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isActive
                        ? "bg-gray-200 font-medium text-gray-1200"
                        : "text-gray-1100 hover:bg-gray-200/70 hover:text-gray-1200",
                    )}
                  >
                    <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </ScrollArea.Viewport>
          <ScrollArea.Scrollbar className={styles.sidebarScrollbar}>
            <ScrollArea.Thumb className={styles.sidebarThumb} />
          </ScrollArea.Scrollbar>
        </ScrollArea.Root>

        <div className="flex shrink-0 flex-col gap-2 pt-3">
          <div className={styles.promoCard}>
            <div className={styles.promoInner}>
              <div className={styles.promoCopy}>
                <p className="flex items-center gap-2 text-sm font-medium tracking-[-0.01em] text-gray-1200">
                  <span aria-hidden="true" className="grid size-5 place-items-center rounded bg-gray-200 text-xs">{dashboardConfig.promo.title.charAt(0).toUpperCase()}</span>
                  {dashboardConfig.promo.title}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-gray-1100 text-pretty">
                  {dashboardConfig.promo.description}
                </p>
              </div>
              <a
                href={dashboardConfig.promo.href}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.promoButton}
              >
                <span>{dashboardConfig.promo.label}</span>
                <ChevronRight size={16} className="shrink-0 text-gray-1100" aria-hidden="true" />
              </a>
            </div>
          </div>

          <Menu.Root>
            <Menu.Trigger
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-gray-1200 transition-[background-color] duration-150 ease-out outline-none hover:bg-gray-200/70 focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-gray-200",
              )}
            >
              <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-gray-200 text-xs">{initials}</span>
              <span className="min-w-0 flex-1 truncate text-start font-medium" title={shortName}>{shortName}</span>
              <ChevronUp className="size-3.5 shrink-0 text-gray-1100" strokeWidth={1.75} aria-hidden="true" />
            </Menu.Trigger>

            <Menu.Portal>
              <Menu.Positioner
                side="top"
                align="start"
                sideOffset={6}
                collisionPadding={8}
                className="z-50 w-[var(--anchor-width)]"
              >
                <Menu.Popup
                  aria-label="Account"
                  className={cn("w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1 text-gray-1200 shadow-[var(--shadow-md)] outline-none", motion.menuPopup)}
                >
                  <Menu.LinkItem href="/Dashboard/profile" closeOnClick className={menuItemClass}>
                    <UserRound className="size-4 shrink-0 text-gray-1100" strokeWidth={1.75} aria-hidden="true" />
                    Profile
                  </Menu.LinkItem>
                  <Menu.LinkItem href="/Dashboard/settings" closeOnClick className={menuItemClass}>
                    <Settings className="size-4 shrink-0 text-gray-1100" strokeWidth={1.75} aria-hidden="true" />
                    Settings
                  </Menu.LinkItem>
                  {isAdmin && (
                    <Menu.LinkItem href={userRoleNav.href} aria-current={pathname === userRoleNav.href ? "page" : undefined} closeOnClick className={menuItemClass}>
                      <userRoleNav.icon className="size-4 shrink-0 text-gray-1100" aria-hidden="true" />
                      {userRoleNav.label}
                    </Menu.LinkItem>
                  )}
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
        </div>
      </div>
    </aside>
  );
}
