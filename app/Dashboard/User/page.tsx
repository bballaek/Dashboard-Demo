"use client";

import { ShieldCheck, UsersRound } from "lucide-react";
import { DashboardSubHeader } from "@/components/dashboard/DashboardSubHeader";
import { MembersTable } from "@/components/dashboard/MembersTable";
import { useCurrentUser } from "@/lib/hooks/useCurrentUser";
import { useUsers } from "@/lib/hooks/useUsers";

export default function DashboardUserPage() {
  const { profile, isAdmin, isLoading: userLoading } = useCurrentUser();
  const { users, isLoading: usersLoading } = useUsers();

  if (userLoading || usersLoading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-1100">
        Loading users…
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-1100">
        Access restricted to workspace administrators.
      </div>
    );
  }

  const total = users.length;
  const admins = users.filter((u) => u.role === "admin").length;
  const pending = users.filter((u) => u.status === "Invited").length;

  const stats = [
    { label: "Members", value: String(total).padStart(2, "0"), detail: "ใน workspace นี้", icon: UsersRound },
    { label: "Admins", value: String(admins).padStart(2, "0"), detail: "สร้างและกำหนดสิทธิ์ได้", icon: ShieldCheck },
    { label: "Invited", value: String(pending).padStart(2, "0"), detail: "รอเข้าใช้งานครั้งแรก", icon: ShieldCheck },
  ] as const;

  return (
    <>
      <DashboardSubHeader
        title="User Role"
        description="จัดการสมาชิกและสิทธิ์การเข้าถึง (ข้อมูลจำลอง)"
      />

      <div className="grid gap-8 p-5 sm:p-8">
        <section aria-label="Workspace summary" className="grid min-w-0 gap-3 sm:grid-cols-3">
          {stats.map(({ label, value, detail, icon: Icon }) => (
            <div key={label} className="rounded-panel bg-gray-background p-(--panel-padding) shadow-custom">
              <article className="flex min-w-0 items-center gap-4 rounded-panel-inner border border-preview-border bg-[var(--color-surface)] p-4 sm:p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gray-200 text-gray-1100">
                  <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs text-gray-1100">{label}</p>
                  <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2">
                    <p className="text-xl font-semibold tabular-nums tracking-tight text-gray-1200">{value}</p>
                    <p className="text-xs text-gray-1100">{detail}</p>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </section>

        <MembersTable currentUserId={profile?.id ?? ""} />
      </div>
    </>
  );
}
