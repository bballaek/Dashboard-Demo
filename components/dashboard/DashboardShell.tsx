"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { DashboardCommandMenu } from "@/components/command-menu";
import { DashboardNavbar } from "./DashboardNavbar";
import { DashboardSidebar } from "./DashboardSidebar";
import { MobileNavigation } from "./MobileNavigation";
import styles from "./dashboard-shell.module.css";

const DESKTOP_QUERY = "(min-width: 768px)";

function subscribeViewport(callback: () => void) {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function desktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

export function DashboardShell({
  account,
  isAdmin,
  children,
}: {
  account: { shortName: string; initials: string };
  isAdmin: boolean;
  children?: ReactNode;
}) {
  const pathname = usePathname();
  const isDesktop = useSyncExternalStore(subscribeViewport, desktopSnapshot, () => false);
  const [sidebar, setSidebar] = useState<{ open: boolean; pathname: string; desktop: boolean } | null>(null);
  const preferenceApplies = sidebar?.desktop === isDesktop && (isDesktop || sidebar.pathname === pathname);
  const sidebarOpen = preferenceApplies ? sidebar.open : isDesktop;

  function setSidebarOpen(open: boolean) {
    setSidebar({ open, pathname, desktop: isDesktop });
  }

  return (
    <div className={cn(styles.shell, "flex h-dvh gap-0 overflow-hidden p-0 md:gap-3 md:py-3 md:pr-3")}>
      <DashboardCommandMenu />
      {isDesktop ? <DashboardSidebar open={sidebarOpen} isAdmin={isAdmin} {...account} /> : <MobileNavigation open={sidebarOpen} onOpenChange={setSidebarOpen} isAdmin={isAdmin} />}

      <main
        className={cn(
          styles.panel,
          "flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-none md:rounded-xl",
        )}
        aria-label="Dashboard content"
      >
        <DashboardNavbar
          mobile={!isDesktop}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />
        <div className={cn(styles.content, "min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto")}>{children}</div>
      </main>
    </div>
  );
}
