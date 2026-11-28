"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@base-ui/react/button";
import { usePathname } from "next/navigation";
import { openCommandMenu } from "@/components/command-menu";
import { getThemePreference, toggleTheme, type ThemePreference } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import { MobileWorkspaceLink } from "./MobileWorkspaceLink";
import { getDashboardNavItem } from "./nav";
import { SidebarToggleIcon, ThemeGlyph } from "./custom-icons";
import styles from "./dashboard-shell.module.css";
import { MenuToggleIcon } from "./MenuToggleIcon";

const iconButtonClass =
  "inline-flex size-8 items-center justify-center rounded-md text-gray-1100 transition-[background-color,color,scale] duration-150 ease-out hover:bg-gray-200 hover:text-gray-1200 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:active:scale-100";

export function DashboardNavbar({
  mobile,
  sidebarOpen,
  onToggleSidebar,
}: {
  mobile: boolean;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}) {
  const pathname = usePathname();
  const current = getDashboardNavItem(pathname);
  const Icon = current.icon;
  const [theme, setTheme] = useState<ThemePreference>("system");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setMounted(true);
      setTheme(getThemePreference());
    });

    const onThemeChange = (e: Event) => {
      setTheme((e as CustomEvent<ThemePreference>).detail);
    };

    window.addEventListener("theme-change", onThemeChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("theme-change", onThemeChange);
    };
  }, []);

  const nextTheme =
    theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
  return (
    <header
      aria-label="Toolbar"
      className={cn(styles.navbar, "flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[var(--color-border)] px-3 sm:px-4")}
    >
      <div className="flex min-w-0 items-center gap-1.5">
        {!mobile && <Button
          type="button"
          className={iconButtonClass}
          aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={sidebarOpen}
          aria-controls="dashboard-sidebar"
          onClick={onToggleSidebar}
        ><SidebarToggleIcon className="size-4" aria-hidden="true" /></Button>}

        {mobile ? <MobileWorkspaceLink /> : <div className="flex min-w-0 items-center gap-2">
          <span
            className="inline-flex size-7 shrink-0 items-center justify-center text-gray-1200"
            aria-hidden="true"
          >
            <Icon className="size-3.5" strokeWidth={1.75} />
          </span>
          <p className="truncate text-sm font-medium text-gray-1200">{current.label}</p>
        </div>}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button
          type="button"
          onClick={openCommandMenu}
          aria-keyshortcuts="Meta+K"
          aria-label="Search"
          className={mobile
            ? "inline-flex size-11 items-center justify-center rounded-md text-gray-1100 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            : "inline-flex h-8 w-9 items-center justify-center gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-sm text-gray-1100 transition-[background-color,border-color,width] duration-150 ease-out hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-[14rem] sm:justify-start sm:px-2.5"}
        >
          <Search className={mobile ? "size-5" : "size-3.5 shrink-0"} strokeWidth={1.75} aria-hidden="true" />
          {!mobile && <>
          <span className="hidden min-w-0 flex-1 truncate text-left sm:inline" aria-hidden="true">
            Search…
          </span>
          <kbd className="hidden h-5 items-center gap-0.5 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-1 font-sans text-[10px] font-medium text-gray-1100 sm:inline-flex">
            <span>⌘</span>
            <span>K</span>
          </kbd>
          </>}
        </Button>

        {mobile ? <Button
          type="button"
          className={cn("inline-flex size-11 items-center justify-center rounded-md text-gray-1100 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", styles.mobileMenuTrigger)}
          aria-label="Open navigation menu"
          aria-expanded={sidebarOpen}
          aria-controls="dashboard-mobile-navigation"
          aria-haspopup="dialog"
          onClick={onToggleSidebar}
        ><MenuToggleIcon open={sidebarOpen} className="size-5" /></Button> : <Button
          type="button"
          className={iconButtonClass}
          aria-label={mounted ? `Current theme: ${theme}. Switch to ${nextTheme}.` : "Change theme"}
          title={mounted ? `Current theme: ${theme}` : undefined}
          onClick={toggleTheme}
        >
          <ThemeGlyph mode={theme} className="size-4" aria-hidden="true" />
        </Button>}
      </div>
    </header>
  );
}
