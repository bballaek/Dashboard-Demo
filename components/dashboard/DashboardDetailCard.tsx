import type { ReactNode } from "react";
import styles from "./overview-dashboard.module.css";

export function DashboardDetailCard({
  id,
  title,
  description,
  icon,
  action,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={styles.panelFrame} aria-labelledby={id}>
      <div className={styles.followupSurface}>
        <header className={styles.followupHeader}>
          {icon}
          <div className="min-w-0 flex-1">
            <h2 id={id} className="text-base font-medium text-gray-1200">{title}</h2>
            {description && <p className="mt-1 text-xs text-gray-1100">{description}</p>}
          </div>
          {action}
        </header>
        {children}
      </div>
    </section>
  );
}
