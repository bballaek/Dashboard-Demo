import { cn } from "@/lib/utils";
import styles from "./menu-toggle-icon.module.css";

export function MenuToggleIcon({ open, className }: { open: boolean; className?: string }) {
  return <svg className={cn(styles.icon, className)} data-open={open ? "" : undefined} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
    <path className={styles.top} d="M4 12h16" />
    <path className={styles.bottom} d="M4 12h16" />
  </svg>;
}
