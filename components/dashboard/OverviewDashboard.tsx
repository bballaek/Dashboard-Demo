"use client";

import Link from "next/link";
import { ArrowUpRight, FileText, GraduationCap, UsersRound } from "lucide-react";
import useSWR from "swr";
import { ScoreVisibilityToggle, useScoreVisibility } from "./ScoreVisibility";
import styles from "./overview-dashboard.module.css";
import badge from "./group-id-badge.module.css";
import { cn } from "@/lib/utils";
import { fetcher, swrDefaults } from "@/lib/hooks/fetcher";
import type { DashboardOverview } from "@/lib/demo/overview";
import type { ReactNode } from "react";

function More({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className={styles.more}>{children}<ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" /></Link>;
}

function Panel({ title, eyebrow, action, children }: { title: string; eyebrow: string; action: ReactNode; children: ReactNode }) {
  return <section className={styles.panelGroup}>
    <div className={styles.panelFrame}>
      <header className={styles.panelHeader}><div><p className={styles.eyebrow}>{eyebrow}</p><h2 className="mt-1 text-base font-medium text-gray-1200">{title}</h2></div>{action}</header>
      <div className={styles.panel}>{children}</div>
    </div>
  </section>;
}

export function OverviewDashboard() {
  const { scoresHidden } = useScoreVisibility();
  const { data, error } = useSWR<{ overview: DashboardOverview }>(
    "demo:overview",
    fetcher,
    { ...swrDefaults, dedupingInterval: 0 },
  );
  const {
    studentCount = 0, classCount = 0, groupCount = 0, emptyGroups = 0,
    assignmentCount = 0, publishedCount = 0, published = [],
  } = data?.overview ?? {};
  const ready = Boolean(data);
  const needsFollowup = emptyGroups > 0;
  const followupTone = error ? "danger" : !ready ? "neutral" : needsFollowup ? "info" : "success";
  const followupLabel = error ? "ข้อมูลไม่พร้อม" : !ready ? "กำลังโหลด" : needsFollowup ? "มีรายการติดตาม" : "เรียบร้อย";
  const metrics = [
    { label: "Students", value: studentCount, detail: `${classCount} classes`, href: "/Dashboard/student", icon: GraduationCap },
    { label: "Activity groups", value: groupCount, detail: `${groupCount - emptyGroups} groups with members`, href: "/Dashboard/group", icon: UsersRound },
    { label: "Published assignments", value: publishedCount, detail: `${assignmentCount} assignments in total`, href: "/Dashboard/group/overview", icon: FileText },
  ];

  return <div className={styles.layout}>
    <div className={styles.metrics}>{metrics.map(({ label, value, detail, href, icon: Icon }) => <Link key={label} href={href} className={styles.metric}>
      <div className={styles.metricFrame}>
        <div className={styles.metricHeader}><h2 className="text-xs font-medium text-gray-1100">{label}</h2><Icon className="size-4 shrink-0 text-gray-1100" aria-hidden="true" /></div>
        <div className={styles.metricSurface}><p className={styles.metricValue}>{ready ? value : "—"}</p><p className="text-xs text-gray-1100">{ready ? detail : ""}</p></div>
      </div>
    </Link>)}</div>

    <div className={styles.columns}>
      <section className={cn(styles.panelFrame, styles.followupCard)} aria-labelledby="overview-next-steps">
        <div className={styles.followupSurface}>
          <header className={styles.followupHeader}>
            <div className="min-w-0 flex-1"><h2 id="overview-next-steps" className="text-base font-medium text-gray-1200">รายการที่ควรติดตาม</h2><p className="mt-1 text-xs text-gray-1100">ตรวจสมาชิกกลุ่มกิจกรรม</p></div>
            <More href="/Dashboard/group">ดูกลุ่ม</More>
          </header>
          <div className={styles.followupStatus}><span className="text-sm text-gray-1100">สถานะ</span><span role="status" className={styles.statusPill} data-tone={followupTone}><span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />{followupLabel}</span></div>
        <div className={styles.followups}>{[
          { count: emptyGroups, title: "กลุ่มที่ยังไม่มีสมาชิก", sub: "จัดสมาชิกให้พร้อมสำหรับงานกลุ่ม", href: "/Dashboard/group", icon: UsersRound },
        ].map(({ count, title, sub, href, icon: Icon }) => <Link key={title} href={href} className={styles.followup}><Icon className="size-4 shrink-0 text-gray-1100" aria-hidden="true" /><span className="min-w-0 flex-1"><span className="block text-sm text-gray-1200">{title}</span><span className="sr-only">{sub}</span></span><span className={styles.count}>{ready ? count : "—"}</span><ArrowUpRight className="size-3.5 shrink-0 text-gray-1100" aria-hidden="true" /></Link>)}</div>
        </div>
      </section>

      <Panel eyebrow="ASSIGNMENTS" title="งานที่กำลังเผยแพร่" action={<div className="flex items-center gap-1"><ScoreVisibilityToggle /><More href="/Dashboard/group/overview">ดูภาพรวมกลุ่ม</More></div>}>
        <ul className={styles.list}>{published.map((assignment) => <li key={assignment.id}><Link href="/Dashboard/group/overview" className={styles.listItem}>
          <span className={cn(badge.badge, "inline-flex h-8 min-w-9 shrink-0 items-center justify-center px-2 text-xs font-medium tabular-nums text-gray-1200")}>{assignment.code}</span>
          <span className="min-w-0 flex-1"><span className="block break-words text-sm font-medium text-gray-1200">{assignment.assignment}</span><span className="mt-0.5 block text-xs text-gray-1100">{assignment.className} · {assignment.type}</span></span><span className="shrink-0 text-xs tabular-nums text-gray-1100">{scoresHidden ? "•••" : `${assignment.score} pts`}</span>
        </Link></li>)}</ul>
        {ready && !published.length && <p className={styles.empty}>ยังไม่มีงานที่เผยแพร่</p>}
      </Panel>
    </div>
    {error && <p role="status" className="text-sm text-gray-1100">ข้อมูลบางส่วนยังไม่พร้อม ลองเปิดหน้าที่เกี่ยวข้องอีกครั้ง</p>}
  </div>;
}