import Link from "next/link";
import { dashboardConfig } from "@/lib/dashboard-config";

export function MobileWorkspaceLink({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/Dashboard"
      onClick={onClick}
      className="min-w-0 truncate rounded-md py-2 text-lg font-semibold text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {dashboardConfig.name}
    </Link>
  );
}
