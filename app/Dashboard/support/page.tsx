import type { Metadata } from "next";
import Link from "next/link";
import { DashboardSubHeader } from "@/components/dashboard/DashboardSubHeader";

export const metadata: Metadata = { title: "Support | Workspace", description: "Help with students and groups" };
const guides = [
  { title: "Manage students", href: "/Dashboard/student", text: "Add or edit students, or import a class list from a CSV file." },
  { title: "Organise groups", href: "/Dashboard/group", text: "Create activity groups, choose members, then track their work in Group Overview and Group Check." },
];
export default function DashboardSupportPage() {
  return <>
    <DashboardSubHeader title="Support" description="Help with your workspace." />
    <div className="grid min-w-0 max-w-3xl gap-4 p-5 sm:p-8">
      {guides.map((guide) => <section key={guide.href} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"><h2 className="text-base font-medium text-gray-1200">{guide.title}</h2><p className="mt-2 text-sm leading-relaxed text-gray-1100">{guide.text}</p><Link href={guide.href} className="mt-3 inline-flex min-h-11 items-center rounded-md text-sm text-gray-1200 underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{guide.title}</Link></section>)}
      <p className="text-sm leading-relaxed text-gray-1100">This is a demo with mock data. Changes stay in this tab only and reset when you reload the page. Export CSV to keep a copy.</p>
    </div>
  </>;
}
