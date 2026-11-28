import { DashboardSubHeader } from "@/components/dashboard/DashboardSubHeader";
import { OverviewDashboard } from "@/components/dashboard/OverviewDashboard";

export default function DashboardOverviewPage() {
  return (
    <>
      <DashboardSubHeader
        title="Today"
        description="A quick look at students, groups, and assignments."
      />
      <OverviewDashboard />
    </>
  );
}
