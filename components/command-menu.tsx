"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutGrid } from "lucide-react";
import { Dialog } from "@base-ui/react/dialog";
import { Input } from "@base-ui/react/input";
import { dashboardSecondaryNav, dashboardNav, type DashboardNavItem } from "@/components/dashboard/nav";
import { cn } from "@/lib/utils";
import styles from "./command-menu.module.css";

const navPages = dashboardNav.flatMap((item) =>
  item.children
    ? [
        { href: item.href, label: item.label, icon: item.icon },
        ...item.children
          .filter((c) => c.href !== item.href)
          .map((c) => ({ href: c.href, label: c.label, icon: item.icon })),
      ]
    : [item],
);

const searchGroups = [
  { label: "Pages", items: navPages },
  { label: "Account & help", items: dashboardSecondaryNav },
];

export function openCommandMenu() {
  window.dispatchEvent(new Event("dashboard-search"));
}

export function DashboardCommandMenu() {
  const searchInput = useRef<HTMLElement>(null);
  const openRef = useRef(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const normalizedQuery = query.trim().toLowerCase();
  const groups = searchGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((page) => page.label.toLowerCase().includes(normalizedQuery)),
    }))
    .filter((group) => group.items.length > 0);
  const results = groups.flatMap((group) => group.items);
  const activeResult = results[activeIndex];

  const openMenu = useCallback(() => {
    openRef.current = true;
    setOpen(true);
    requestAnimationFrame(() => searchInput.current?.focus());
  }, []);

  const closeMenu = useCallback(() => {
    openRef.current = false;
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  }, []);

  useEffect(() => {
    function open() {
      openMenu();
    }
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (openRef.current) closeMenu();
        else openMenu();
      }
    }
    window.addEventListener("dashboard-search", open);
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("dashboard-search", open);
      window.removeEventListener("keydown", shortcut);
    };
  }, [closeMenu, openMenu]);

  function handleSearchKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (!results.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => (current + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => (current - 1 + results.length) % results.length);
    } else if (event.key === "Enter" && activeResult) {
      event.preventDefault();
      closeMenu();
      router.push(activeResult.href);
    }
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        openRef.current = nextOpen;
        setOpen(nextOpen);
        if (!nextOpen) {
          setQuery("");
          setActiveIndex(0);
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Viewport className={styles.viewport}>
          <Dialog.Popup className={styles.dialog} aria-labelledby="search-title" initialFocus={searchInput}>
            <div className={styles.content}>
              <Dialog.Title id="search-title" className="sr-only">Search</Dialog.Title>
              <label htmlFor="dashboard-query" className="sr-only">Search dashboard pages</label>
              <div className={styles.searchBar}>
                <div className={styles.searchBox}>
                  <Input
                    ref={searchInput}
                    id="dashboard-query"
                    type="search"
                    value={query}
                    onValueChange={(value) => { setQuery(value); setActiveIndex(0); }}
                    onKeyDown={handleSearchKeyDown}
                    placeholder="Search pages…"
                    autoComplete="off"
                    className={styles.input}
                  />
                </div>
              </div>

              {groups.map((group, groupIndex) => {
                const start = groups.slice(0, groupIndex).reduce((sum, current) => sum + current.items.length, 0);
                return (
                  <section key={group.label} className={styles.group}>
                    <h3 className={styles.groupLabel}>{group.label}</h3>
                    <ul className={styles.results} aria-label={group.label}>
                      {group.items.map((page, index) => (
                        <ResultLink
                          key={page.href}
                          page={page}
                          active={start + index === activeIndex}
                          onHover={() => setActiveIndex(start + index)}
                          onNavigate={closeMenu}
                        />
                      ))}
                    </ul>
                  </section>
                );
              })}
              {results.length === 0 && <p className={styles.emptyState}>No pages found.</p>}
              <p className="sr-only" role="status" aria-live="polite">
                {results.length > 0
                  ? `${results.length} ${results.length === 1 ? "page" : "pages"}. ${activeResult?.label ?? ""} selected.`
                  : "No pages found."}
              </p>
            </div>

            <footer className={styles.footer}>
              <LayoutGrid size={16} aria-hidden="true" className={styles.footerMark} />
              <div className={styles.hints} aria-label="Keyboard shortcuts">
                <span className={styles.hint}><kbd>↑</kbd><kbd>↓</kbd><span>navigate</span></span>
                <span className={styles.hint}><kbd>↵</kbd><span>select</span></span>
                <span className={styles.hint}><kbd>esc</kbd><span>close</span></span>
              </div>
            </footer>
            <Dialog.Close className="sr-only">Close search</Dialog.Close>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function ResultLink({
  page,
  active,
  onHover,
  onNavigate,
}: {
  page: DashboardNavItem;
  active: boolean;
  onHover: () => void;
  onNavigate: () => void;
}) {
  const Icon = page.icon;
  return (
    <li>
      <Link
        href={page.href}
        onClick={onNavigate}
        onMouseEnter={onHover}
        className={cn(styles.result, active && styles.activeResult)}
      >
        <Icon width={16} height={16} aria-hidden="true" className={styles.resultIcon} />
        <span className={styles.resultLabel}>{page.label}</span>
      </Link>
    </li>
  );
}
