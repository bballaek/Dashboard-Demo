import type { Metadata } from "next";
import { DashboardSubHeader } from "@/components/dashboard/DashboardSubHeader";
import { GroupOverviewTable } from "@/components/dashboard/GroupOverviewTable";

export const metadata: Metadata = {
  title: "Group Overview | Workspace",
  description: "Group assignment submissions, scoring matrix, and progress overview",
};

export default function DashboardGroupOverviewPage() {
  return (
    <>
      <DashboardSubHeader
        title="Group Overview"
        description="Matrix overview of group assignment submissions, progress, and scores."
      />
      <div className="grid gap-8 p-5 sm:p-8">
        <GroupOverviewTable />
      </div>
    </>
  );
}

