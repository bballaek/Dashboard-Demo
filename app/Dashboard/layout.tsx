"use client";

import type { ReactNode } from "react";
import { ScoreVisibilityProvider } from "@/components/dashboard/ScoreVisibility";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { profileIdentity } from "@/lib/user";
import { useCurrentUser } from "@/lib/hooks/useCurrentUser";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { profile, isAdmin } = useCurrentUser();

  const account = profile
    ? profileIdentity(profile)
    : { shortName: "User", initials: "U" };

  return (
    <DashboardShell account={account} isAdmin={isAdmin}>
      <ScoreVisibilityProvider>{children}</ScoreVisibilityProvider>
    </DashboardShell>
  );
}
