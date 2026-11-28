import type { Metadata } from "next";
import { DashboardSubHeader } from "@/components/dashboard/DashboardSubHeader";
import { GroupTable } from "@/components/dashboard/GroupTable";

export const metadata: Metadata = {
  title: "Group | Workspace",
  description: "Manage activity groups and team assignments",
};

export default function DashboardGroupPage() {
  return (
    <>
      <DashboardSubHeader
        title="Group"
        description="Organise students into activity groups or project teams. Each group has a number and a letter — e.g. 1A, 2B, 3C."
      />
      <div className="grid gap-8 p-5 sm:p-8">
        <GroupTable />
      </div>
    </>
  );
}
