import type { Metadata } from "next";
import { DashboardSubHeader } from "@/components/dashboard/DashboardSubHeader";
import { StudentTable } from "@/components/dashboard/StudentTable";

export const metadata: Metadata = {
  title: "Student | Workspace",
  description: "Student directory and learning profiles",
};

export default function DashboardStudentPage() {
  return (
    <>
      <DashboardSubHeader
        title="Student"
        description="Student directory and learning profiles."
      />

      <div className="grid gap-8 p-5 sm:p-8">
        <StudentTable />
      </div>
    </>
  );
}
