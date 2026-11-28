"use client";

import Link from "next/link";
import { ArrowUpRight, Settings, ShieldCheck, UserRound } from "lucide-react";
import { DashboardDetailCard } from "@/components/dashboard/DashboardDetailCard";
import { DashboardSubHeader } from "@/components/dashboard/DashboardSubHeader";
import { useCurrentUser } from "@/lib/hooks/useCurrentUser";
import { displayName, profileIdentity } from "@/lib/user";
import { dashboardConfig } from "@/lib/dashboard-config";
import { EditProfileButton } from "./EditProfileButton";

const labelClass = "text-xs font-medium text-gray-1100";
const valueClass = "mt-1 text-sm font-medium text-gray-1200 [overflow-wrap:anywhere]";

export default function DashboardProfilePage() {
  const { profile, isLoading } = useCurrentUser();

  if (isLoading || !profile) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-1100">
        Loading profile…
      </div>
    );
  }

  const name = displayName(profile);
  const { initials } = profileIdentity(profile);
  const isAdmin = profile.role === "admin";
  const classes = [...new Set(profile.allowedClasses)];

  return (
    <>
      <DashboardSubHeader title="Profile" description="Your account details and workspace access." />
      <div className="@container grid max-w-5xl gap-4 p-5 sm:p-8">
        <section
          aria-labelledby="profile-name"
          className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]"
        >
          <div
            aria-hidden="true"
            className="h-20 border-b border-[var(--color-border)] bg-[radial-gradient(ellipse_at_top_right,var(--accent),transparent_75%)] bg-[color:var(--color-surface-muted)] sm:h-24"
          />
          <div className="relative px-5 pb-5 sm:px-6 sm:pb-6">
            <span
              aria-hidden="true"
              className="-mt-8 grid size-16 place-items-center rounded-full border-4 border-[var(--color-surface)] bg-gray-200 text-xl font-semibold text-gray-1200"
            >
              {initials}
            </span>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                <h2 id="profile-name" className="text-xl font-semibold tracking-tight text-gray-1200 [overflow-wrap:anywhere]">
                  {name}
                </h2>
                <p className="mt-1 text-sm text-gray-1100">{dashboardConfig.name}</p>
              </div>
              <Link href="/Dashboard/settings" className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--color-border)] px-3 text-sm font-medium text-gray-1200 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Settings className="size-4 shrink-0 text-gray-1100" strokeWidth={1.75} aria-hidden="true" />
                Account settings
                <ArrowUpRight className="size-3.5 shrink-0 text-gray-1100" strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <div className="grid gap-4 @min-[42rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <DashboardDetailCard
            id="personal-details"
            title="Personal details"
            action={<EditProfileButton firstName={profile.firstName ?? ""} lastName={profile.lastName ?? ""} />}
            icon={<UserRound className="size-4 shrink-0 text-gray-1100" strokeWidth={1.75} aria-hidden="true" />}
          >
            <dl className="grid gap-4 p-4 sm:p-5 @min-[28rem]:grid-cols-2">
              <div className="min-w-0">
                <dt className={labelClass}>First name</dt>
                <dd className={valueClass}>{profile.firstName || "—"}</dd>
              </div>
              <div className="min-w-0">
                <dt className={labelClass}>Last name</dt>
                <dd className={valueClass}>{profile.lastName || "—"}</dd>
              </div>
              <div className="min-w-0 @min-[28rem]:col-span-2">
                <dt className={labelClass}>Email</dt>
                <dd className={valueClass}>{profile.email}</dd>
              </div>
            </dl>
          </DashboardDetailCard>

          <DashboardDetailCard
            id="workspace-access"
            title="Workspace access"
            icon={<ShieldCheck className="size-4 shrink-0 text-gray-1100" strokeWidth={1.75} aria-hidden="true" />}
          >
            <dl className="grid gap-4 p-4 sm:p-5">
              <div>
                <dt className={labelClass}>Role</dt>
                <dd className={valueClass}>{isAdmin ? "Admin" : "Teacher"}</dd>
              </div>
              <div>
                <dt className={labelClass}>Classes</dt>
                <dd className={valueClass}>
                  {isAdmin ? "All classes" : classes.join(", ") || "No classes assigned"}
                </dd>
              </div>
            </dl>
          </DashboardDetailCard>
        </div>
      </div>
    </>
  );
}
