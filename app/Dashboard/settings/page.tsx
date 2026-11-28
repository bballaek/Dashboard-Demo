import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Monitor, UserRound } from "lucide-react";
import { DashboardDetailCard } from "@/components/dashboard/DashboardDetailCard";
import { DashboardSubHeader } from "@/components/dashboard/DashboardSubHeader";
import { AppearanceOptions } from "./AppearanceOptions";

export const metadata: Metadata = {
  title: "Settings | Workspace",
  description: "Account and appearance settings for this dashboard.",
};

const accountLinks = [
  {
    href: "/Dashboard/profile",
    label: "Profile",
    detail: "View your personal details and workspace access.",
    icon: UserRound,
  },
];

export default function DashboardSettingsPage() {
  return (
    <>
      <DashboardSubHeader title="Settings" description="Manage your account and how the dashboard looks." />
      <div className="@container grid max-w-5xl gap-4 p-5 sm:p-8">
        <DashboardDetailCard
          id="settings-appearance"
          title="Appearance"
          description="Your theme preference is saved in this browser."
          icon={<Monitor className="size-4 shrink-0 text-gray-1100" aria-hidden="true" />}
        >
          <AppearanceOptions />
        </DashboardDetailCard>

        <DashboardDetailCard
          id="settings-account"
          title="Account"
          icon={<UserRound className="size-4 shrink-0 text-gray-1100" aria-hidden="true" />}
        >
          <ul className="divide-y divide-[var(--color-border)]">
            {accountLinks.map(({ href, label, detail, icon: Icon }) => (
              <li key={href}>
                <Link href={href} className="flex min-h-14 items-center gap-3 px-4 py-3 hover:bg-[var(--color-surface-muted)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-gray-1100">
                    <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-gray-1200">{label}</span>
                    <span className="mt-0.5 block text-xs text-gray-1100">{detail}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-gray-1100 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </DashboardDetailCard>
      </div>
    </>
  );
}
