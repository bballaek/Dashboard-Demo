import type { Metadata } from "next";
import { DashboardSubHeader } from "@/components/dashboard/DashboardSubHeader";
import { GroupCheckTable } from "@/components/dashboard/GroupCheckTable";

export const metadata: Metadata = {
  title: "Group Check | Workspace",
  description: "Group scoring, project evaluation, and milestone tracking",
};

export default function DashboardGroupCheckPage() {
  return (
    <>
      <DashboardSubHeader
        title="Group Check"
        description="Evaluate group projects, track milestone progress, record scores, and provide team feedback."
      />
      <div className="grid gap-8 p-5 sm:p-8">
        <GroupCheckTable />
      </div>
    </>
  );
}

