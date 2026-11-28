"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { Check, CheckCircle2, ChevronDown, Clock, ListChecks, MoreHorizontal, Pencil, Plus, Save, Sparkles, X } from "lucide-react";
import { Button } from "@base-ui/react/button";
import { Dialog } from "@base-ui/react/dialog";
import { Input } from "@base-ui/react/input";
import { Menu } from "@base-ui/react/menu";
import { Select } from "@base-ui/react/select";
import {
  type ActivityGroup,
  type GroupAssessment,
  type GroupCheckStatus,
  type GroupTask,
  type Milestone,
  type Student,
} from "@/lib/demo/seed";
import {
  saveGroupAssessments,
  saveGroupTasks,
  useGroupAssessments,
  useGroupTasks,
  useGroups,
} from "@/lib/hooks/useGroups";
import { saveScores, useScores } from "@/lib/hooks/useScores";
import { useStudents } from "@/lib/hooks/useStudents";
import { useScoreVisibility } from "./ScoreVisibility";
import layout from "./score-overview.module.css";
import { cn } from "@/lib/utils";
import badgeStyles from "./group-id-badge.module.css";
import { DashboardSelect } from "./DashboardSelect";
import { DashboardSortHeader, DashboardTable, useDashboardPagination, DashboardTableFooter, type SortDirection } from "./DashboardTable";
import { DashboardTableToolbar } from "./DashboardTableToolbar";
import { exportTableCsv, readTableCsv } from "@/lib/table-csv";
import {
  ResponsiveDrawer,
  ResponsiveDrawerTitle,
  ResponsiveDrawerClose,
} from "./ResponsiveDrawer";

const STATUS_CONFIG: Record<
  GroupCheckStatus,
  { label: string; badgeClass: string; dotClass: string; trackClass: string }
> = {
  Completed: {
    label: "Completed",
    badgeClass: "border-transparent bg-[var(--color-badge-success-bg)] text-[var(--color-badge-success)]",
    dotClass: "bg-[var(--color-badge-success)]",
    trackClass: "bg-[var(--color-badge-success-bg)]",
  },
  Submitted: {
    label: "Submitted",
    badgeClass: "border-transparent bg-[var(--color-badge-info-bg)] text-[var(--color-badge-info)]",
    dotClass: "bg-[var(--color-badge-info)]",
    trackClass: "bg-[var(--color-badge-info-bg)]",
  },
  "In Progress": {
    label: "In Progress",
    badgeClass: "border-transparent bg-[var(--color-badge-warning-bg)] text-[var(--color-badge-warning)]",
    dotClass: "bg-[var(--color-badge-warning)]",
    trackClass: "bg-[var(--color-badge-warning-bg)]",
  },
  "Needs Revision": {
    label: "Needs Revision",
    badgeClass: "border-transparent bg-[var(--color-badge-danger-bg)] text-[var(--color-badge-danger)]",
    dotClass: "bg-[var(--color-badge-danger)]",
    trackClass: "bg-[var(--color-badge-danger-bg)]",
  },
  Pending: {
    label: "Pending",
    badgeClass: "border-transparent bg-[var(--color-badge-neutral-bg)] text-[var(--color-badge-neutral)]",
    dotClass: "bg-[var(--color-badge-neutral)]",
    trackClass: "bg-[var(--color-badge-neutral-bg)]",
  },
};

const ALL_STATUSES: GroupCheckStatus[] = [
  "Completed",
  "Submitted",
  "In Progress",
  "Needs Revision",
  "Pending",
];

const CSV_HEADERS = [
  "Group ID",
  "Group Name",
  "Class",
  "Task",
  "Status",
  "Score",
  "Max Score",
  "Progress %",
  "Feedback",
];

const selectTriggerClass =
  "inline-flex h-9 w-full items-center justify-between gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring";

const inputClass =
  "h-9 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring";

function formatMemberShort(members: Student[]): string {
  if (members.length === 0) return "—";
  const firstNames = members.map((m) => m.name.trim().split(/\s+/)[0]);
  if (firstNames.length > 2) {
    return `${firstNames.slice(0, 2).join(", ")}, ...`;
  }
  return firstNames.join(", ");
}

function getProgressPercent(milestones: Milestone[]): number {
  if (!milestones.length) return 0;
  const done = milestones.filter((m) => m.completed).length;
  return Math.round((done / milestones.length) * 100);
}

type SortKey = "groupId" | "name" | "className" | "taskName" | "progress" | "status" | "score";

export function GroupCheckTable() {
  const { scoresHidden } = useScoreVisibility();
  const { groups: remoteGroups, isLoading: groupsLoading } = useGroups();
  const {
    groupAssessments: remoteAssessments,
    isLoading: assessmentsLoading,
    mutate: mutateAssessments,
  } = useGroupAssessments();
  const { groupTasks: remoteTasks, isLoading: tasksLoading, mutate: mutateTasks } = useGroupTasks();
  const { scores: remoteScores, mutate: mutateScores } = useScores();
  const { students } = useStudents();
  const [groups, setGroups] = useState<ActivityGroup[]>(remoteGroups);
  const [assessments, setAssessments] = useState<GroupAssessment[]>(remoteAssessments);
  const [tasks, setTasks] = useState<GroupTask[]>(remoteTasks);

  const [classFilter, setClassFilter] = useState<string>("All");
  const [taskFilter, setTaskFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [query, setQuery] = useState("");

  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const [activeDrawer, setActiveDrawer] = useState<GroupAssessment | null>(null);
  const [drawerDraft, setDrawerDraft] = useState<GroupAssessment | null>(null);
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [notification, setNotification] = useState("");
  const [syncFeedback, setSyncFeedback] = useState("");

  useEffect(() => {
    if (groupsLoading || assessmentsLoading || tasksLoading) return;
    const frame = requestAnimationFrame(() => {
      setGroups(remoteGroups);
      setAssessments(remoteAssessments);
      setTasks(remoteTasks);
    });
    return () => cancelAnimationFrame(frame);
  }, [groupsLoading, assessmentsLoading, tasksLoading, remoteGroups, remoteAssessments, remoteTasks]);

  async function persistAssessments(next: GroupAssessment[]) {
    const response = await saveGroupAssessments(next);
    await mutateAssessments(response, { revalidate: false });
    setAssessments(response.groupAssessments);
  }

  async function persistTasks(next: GroupTask[]) {
    const response = await saveGroupTasks(next);
    await mutateTasks(response, { revalidate: false });
    setTasks(response.groupTasks);
  }

  type CombinedRow = {
    group: ActivityGroup;
    assessment: GroupAssessment;
    members: Student[];
    progress: number;
  };

  const rows: CombinedRow[] = useMemo(() => {
    if (taskFilter !== "All") {
      const selectedTask = tasks.find((t) => t.title === taskFilter);
      const targetGroups = groups.filter(
        (g) => !selectedTask || selectedTask.className === "All" || g.className === selectedTask.className,
      );

      return targetGroups.map((g) => {
        const assessment =
          assessments.find((a) => a.groupId === g.id && a.taskName === taskFilter) ?? {
            groupId: g.id,
            taskName: taskFilter,
            status: "Pending",
            milestones: selectedTask?.milestones?.map((m, i) => ({
              id: `m${i + 1}`,
              title: m,
              completed: false,
            })) ?? [
              { id: "m1", title: "Topic approval & outline", completed: false },
              { id: "m2", title: "Progress draft & research", completed: false },
              { id: "m3", title: "Final report & deliverable", completed: false },
              { id: "m4", title: "Presentation & defense", completed: false },
            ],
            rubric: [
              { name: "Content & Research", score: 0, maxScore: Math.round((selectedTask?.maxScore ?? 100) * 0.4) },
              { name: "Teamwork & Collaboration", score: 0, maxScore: Math.round((selectedTask?.maxScore ?? 100) * 0.3) },
              { name: "Presentation & Delivery", score: 0, maxScore: Math.round((selectedTask?.maxScore ?? 100) * 0.3) },
            ],
            score: null,
            maxScore: selectedTask?.maxScore ?? 100,
            feedback: "",
            lastUpdated: new Date().toISOString().slice(0, 10),
          };

        const members = g.studentIds?.length
          ? students.filter((s) => g.studentIds.includes(s.studentId))
          : [];

        return {
          group: g,
          assessment,
          members,
          progress: getProgressPercent(assessment.milestones),
        };
      });
    }

    return assessments.map((a) => {
      const group = groups.find((g) => g.id === a.groupId) ?? {
        id: a.groupId,
        number: a.groupId.replace(/\D/g, "") || "1",
        letter: a.groupId.replace(/\d/g, "") || "A",
        name: `Group ${a.groupId}`,
        className: "M.1",
        description: "",
        studentIds: [],
      };

      const members = group.studentIds?.length
        ? students.filter((s) => group.studentIds.includes(s.studentId))
        : [];

      return {
        group,
        assessment: a,
        members,
        progress: getProgressPercent(a.milestones),
      };
    });
  }, [groups, assessments, tasks, taskFilter, students]);

  const taskOptions = useMemo(() => {
    const fromTasks = tasks.map((t) => t.title);
    const fromAssessments = assessments.map((a) => a.taskName);
    return ["All", ...Array.from(new Set([...fromTasks, ...fromAssessments]))].sort();
  }, [tasks, assessments]);

  const classOptions = useMemo(() => {
    const fromGroups = groups.map((g) => g.className);
    const fromTasks = tasks.map((t) => t.className).filter((c) => c !== "All");
    return ["All", ...Array.from(new Set(["M.1", "M.2", ...fromGroups, ...fromTasks]))].sort();
  }, [groups, tasks]);

  function toggleSort(key: SortKey) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDirection("asc");
      return;
    }
    if (sortDirection === "asc") {
      setSortDirection("desc");
      return;
    }
    setSortKey(null);
    setSortDirection("asc");
  }

  const filtered = rows.filter((r) => {
    const matchClass = classFilter === "All" || r.group.className === classFilter;
    const matchTask = taskFilter === "All" || r.assessment.taskName === taskFilter;
    const matchStatus = statusFilter === "All" || r.assessment.status === statusFilter;
    const q = query.trim().toLowerCase();
    const memberNames = r.members.map((m) => m.name.toLowerCase()).join(" ");
    const matchQuery =
      !q ||
      r.group.id.toLowerCase().includes(q) ||
      r.group.name.toLowerCase().includes(q) ||
      r.assessment.taskName.toLowerCase().includes(q) ||
      r.assessment.feedback.toLowerCase().includes(q) ||
      memberNames.includes(q);
    return matchClass && matchTask && matchStatus && matchQuery;
  });

  const visible = sortKey
    ? [...filtered].sort((a, b) => {
        let cmp = 0;
        if (sortKey === "groupId") {
          cmp = a.group.id.localeCompare(b.group.id, undefined, { numeric: true });
        } else if (sortKey === "name") {
          cmp = a.group.name.localeCompare(b.group.name);
        } else if (sortKey === "className") {
          cmp = a.group.className.localeCompare(b.group.className);
        } else if (sortKey === "taskName") {
          cmp = a.assessment.taskName.localeCompare(b.assessment.taskName);
        } else if (sortKey === "progress") {
          cmp = a.progress - b.progress;
        } else if (sortKey === "status") {
          cmp = a.assessment.status.localeCompare(b.assessment.status);
        } else if (sortKey === "score") {
          const scoreA = a.assessment.score ?? -1;
          const scoreB = b.assessment.score ?? -1;
          cmp = scoreA - scoreB;
        }
        return sortDirection === "asc" ? cmp : -cmp;
      })
    : filtered;

  async function updateAssessment(updated: GroupAssessment) {
    const idx = assessments.findIndex(
      (a) => a.groupId === updated.groupId && a.taskName === updated.taskName,
    );
    const next =
      idx >= 0
        ? assessments.map((item, index) => (index === idx ? updated : item))
        : [...assessments, updated];
    setAssessments(next);
    try {
      await persistAssessments(next);
    } catch {
      setNotification("Could not save group assessment. Try again.");
    }
  }

  function handleInlineScoreChange(groupId: string, taskName: string, newScoreStr: string, maxScore: number) {
    const target = rows.find((r) => r.group.id === groupId && r.assessment.taskName === taskName)?.assessment;
    if (!target) return;
    const val = newScoreStr.trim() === "" ? null : Number(newScoreStr);
    if (val !== null && (!Number.isFinite(val) || val < 0 || val > maxScore)) return;

    const newStatus: GroupCheckStatus =
      val !== null ? "Completed" : target.status === "Completed" ? "In Progress" : target.status;

    const updated: GroupAssessment = {
      ...target,
      score: val,
      status: newStatus,
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
    updateAssessment(updated);
  }

  function handleQuickStatus(groupId: string, taskName: string, newStatus: GroupCheckStatus) {
    const target = rows.find((r) => r.group.id === groupId && r.assessment.taskName === taskName)?.assessment;
    if (!target) return;
    const updated: GroupAssessment = {
      ...target,
      status: newStatus,
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
    updateAssessment(updated);
    setNotification(`Group ${groupId} marked as ${newStatus}.`);
  }

  function openDrawer(assessment: GroupAssessment) {
    setActiveDrawer(assessment);
    setDrawerDraft(structuredClone(assessment));
    setSyncFeedback("");
  }

  function closeDrawer() {
    setActiveDrawer(null);
    setDrawerDraft(null);
    setSyncFeedback("");
  }

  function handleSaveDrawer() {
    if (!drawerDraft) return;
    updateAssessment(drawerDraft);
    setNotification(`Score saved for group ${drawerDraft.groupId} · ${drawerDraft.taskName}.`);
    closeDrawer();
  }

  // Sync group score to individual student scores in Score Entry
  async function handleSyncScoreToStudents(assessment: GroupAssessment) {
    if (assessment.score === null) {
      setSyncFeedback("Enter a score before syncing to student records.");
      return;
    }
    const group = groups.find((g) => g.id === assessment.groupId);
    if (!group || !group.studentIds?.length) {
      setSyncFeedback("No students assigned to this group.");
      return;
    }

    try {
      const currentScores = { ...remoteScores };
      const assignmentId = 3;
      for (const stId of group.studentIds) {
        currentScores[`${assignmentId}:${stId}`] = String(assessment.score);
      }

      const response = await saveScores(currentScores);
      await mutateScores(response, { revalidate: false });
      setSyncFeedback(`Score synced to ${group.studentIds.length} members in Score Entry!`);
    } catch {
      setSyncFeedback("Could not sync scores to student records.");
    }
  }

  async function handleCreateTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const title = String(fd.get("title") ?? "").trim();
    const targetClass = String(fd.get("className") ?? "All").trim();
    const maxScore = Number(fd.get("maxScore")) || 100;
    const dueDate = String(fd.get("dueDate") ?? "").trim();
    const description = String(fd.get("description") ?? "").trim();

    if (!title) return;

    const newTask: GroupTask = {
      id: `task-${Date.now()}`,
      title,
      className: targetClass,
      maxScore,
      dueDate,
      description,
      milestones: [
        "Topic approval & research plan",
        "Progress draft & methodology",
        "Project deliverable / prototype",
        "Final presentation & evaluation",
      ],
    };

    const nextTasks = [newTask, ...tasks];

    // Pre-populate assessment entries for all matching groups
    const targetGroups = groups.filter((g) => targetClass === "All" || g.className === targetClass);
    const nextAssessments = [...assessments];

    for (const g of targetGroups) {
      const exists = nextAssessments.some((a) => a.groupId === g.id && a.taskName === title);
      if (!exists) {
        nextAssessments.push({
          groupId: g.id,
          taskName: title,
          status: "Pending",
          milestones: newTask.milestones.map((m, i) => ({
            id: `m${i + 1}`,
            title: m,
            completed: false,
          })),
          rubric: [
            { name: "Content & Research", score: 0, maxScore: Math.round(maxScore * 0.4) },
            { name: "Teamwork & Collaboration", score: 0, maxScore: Math.round(maxScore * 0.3) },
            { name: "Presentation & Delivery", score: 0, maxScore: Math.round(maxScore * 0.3) },
          ],
          score: null,
          maxScore,
          feedback: "",
          lastUpdated: new Date().toISOString().slice(0, 10),
        });
      }
    }

    try {
      await persistTasks(nextTasks);
      await persistAssessments(nextAssessments);
      setTaskFilter(title);
      setAddTaskOpen(false);
      setNotification(`Task "${title}" created for ${targetGroups.length} groups.`);
    } catch {
      setNotification("Could not save new group task.");
    }
  }

  function handleExport() {
    exportTableCsv("group-check-assessments.csv", [
      CSV_HEADERS,
      ...visible.map((r) => [
        r.group.id,
        r.group.name,
        r.group.className,
        r.assessment.taskName,
        r.assessment.status,
        r.assessment.score !== null ? String(r.assessment.score) : "",
        String(r.assessment.maxScore),
        `${r.progress}%`,
        r.assessment.feedback,
      ]),
    ]);
  }

  async function handleImport(file: File) {
    const records = await readTableCsv(file, CSV_HEADERS);
    let importedCount = 0;
    const nextAssessments = [...assessments];

    for (const [groupId, , , taskName, status, scoreStr, maxScoreStr, , feedback] of records) {
      if (!groupId?.trim()) continue;
      const cleanId = groupId.trim();
      const cleanTask = taskName?.trim() || "Group Project";
      const score = scoreStr.trim() !== "" ? Number(scoreStr) : null;
      const maxScore = Number(maxScoreStr) || 100;
      const validStatus: GroupCheckStatus = ALL_STATUSES.includes(status as GroupCheckStatus)
        ? (status as GroupCheckStatus)
        : "Pending";

      const idx = nextAssessments.findIndex((a) => a.groupId === cleanId && a.taskName === cleanTask);
      const assessment: GroupAssessment = {
        groupId: cleanId,
        taskName: cleanTask,
        status: validStatus,
        milestones: idx >= 0 ? nextAssessments[idx].milestones : [
          { id: "m1", title: "Topic approval & outline", completed: false },
          { id: "m2", title: "Progress draft & research", completed: false },
          { id: "m3", title: "Final report & deliverable", completed: false },
          { id: "m4", title: "Presentation & defense", completed: false },
        ],
        rubric: idx >= 0 ? nextAssessments[idx].rubric : [
          { name: "Content & Research", score: 0, maxScore: Math.round(maxScore * 0.4) },
          { name: "Teamwork & Collaboration", score: 0, maxScore: Math.round(maxScore * 0.3) },
          { name: "Presentation & Delivery", score: 0, maxScore: Math.round(maxScore * 0.3) },
        ],
        score,
        maxScore,
        feedback: feedback?.trim() ?? "",
        lastUpdated: new Date().toISOString().slice(0, 10),
      };

      if (idx >= 0) {
        nextAssessments[idx] = assessment;
      } else {
        nextAssessments.push(assessment);
      }
      importedCount++;
    }

    try {
      await persistAssessments(nextAssessments);
      setNotification(`${importedCount} group assessments imported.`);
    } catch {
      setNotification("Could not import group assessments.");
    }
  }

  const completedCount = rows.filter((r) => r.assessment.status === "Completed").length;
  const scoredRows = rows.filter((r) => r.assessment.score !== null);
  const avgScore = scoredRows.length > 0
    ? (scoredRows.reduce((acc, r) => acc + (r.assessment.score ?? 0), 0) / scoredRows.length).toFixed(1)
    : "—";

  const { pagedRows, pagination } = useDashboardPagination(visible, [query, classFilter, taskFilter, statusFilter, sortKey, sortDirection]);

  return (
    <div className={layout.form}>
      <div className={layout.toolbar}>
        <div className={cn(layout.filters, layout.filtersTwo)}>
          <DashboardSelect
            label="Class"
            value={classFilter}
            options={classOptions.map((c) => ({ value: c, label: c === "All" ? "All classes" : c }))}
            onChange={setClassFilter}
          />
          <DashboardSelect
            label="Task"
            value={taskFilter}
            options={taskOptions.map((t) => ({ value: t, label: t === "All" ? "All tasks" : t }))}
            onChange={setTaskFilter}
          />
        </div>

        <div className={cn(layout.checkActions, "flex w-full flex-wrap items-center gap-3")}>
          <div className="flex w-full items-center gap-2.5 text-xs text-gray-1100 sm:w-auto">
            <span className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 tabular-nums sm:flex-none">
              Completed: <strong className="font-semibold text-gray-1200">{completedCount}/{rows.length}</strong>
            </span>
            <span className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 tabular-nums sm:flex-none">
              Avg Score: <strong className="font-semibold text-gray-1200">{scoresHidden ? "•••" : avgScore}</strong>
            </span>
          </div>

          <Button
            type="button"
            onClick={() => setAddTaskOpen(true)}
            className="btn-elevated inline-flex h-10 w-full items-center justify-center gap-1.5 px-3.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto"
          >
            <Plus className="size-4" strokeWidth={2} />
            <span>Add Task</span>
          </Button>
        </div>
      </div>

      <DashboardTable showScoreToggle inlineFooter pagination={pagination}
        title={taskFilter !== "All" ? `Group Check · ${taskFilter}` : "Group Check"}
        toolbar={
          <DashboardTableToolbar
            noun="assessment"
            plural="assessments"
            query={query}
            onQueryChange={setQuery}
            filter={statusFilter}
            onFilterChange={setStatusFilter}
            filterOptions={[
              { value: "All", label: "All statuses" },
              ...ALL_STATUSES.map((s) => ({ value: s, label: s })),
            ]}
            onAdd={() => setAddTaskOpen(true)}
            onExport={handleExport}
            onImport={handleImport}
          />
        }
        footer={
          <DashboardTableFooter
            count={visible.length}
            label={visible.length === 1 ? "group" : "groups"}
            suffix={
              statusFilter !== "All" || classFilter !== "All" || taskFilter !== "All" || query.trim()
                ? `filtered · ${completedCount} completed · Avg: ${scoresHidden ? "•••" : avgScore}`
                : `${completedCount} completed · Avg: ${scoresHidden ? "•••" : avgScore}`
            }
          />
        }
      >
        <table className="w-full min-w-[58rem] border-collapse text-left text-sm">
          <thead className="text-xs font-medium text-gray-1100">
            <tr className="border-b border-[var(--color-border)]">
              <DashboardSortHeader label="No." sortKey="groupId" currentSortKey={sortKey} direction={sortDirection} onSort={toggleSort} className="w-16" />
              <DashboardSortHeader label="Group & Task" sortKey="name" currentSortKey={sortKey} direction={sortDirection} onSort={toggleSort} />
              <DashboardSortHeader label="Class" sortKey="className" currentSortKey={sortKey} direction={sortDirection} onSort={toggleSort} className="w-20" />
              <th scope="col" className="whitespace-nowrap px-4 py-2.5 font-medium sm:px-5">Members</th>
              <DashboardSortHeader label="Milestones / Progress" sortKey="progress" currentSortKey={sortKey} direction={sortDirection} onSort={toggleSort} className="min-w-36" />
              <DashboardSortHeader label="Status" sortKey="status" currentSortKey={sortKey} direction={sortDirection} onSort={toggleSort} className="w-32" />
              <DashboardSortHeader label="Score" sortKey="score" currentSortKey={sortKey} direction={sortDirection} onSort={toggleSort} className="w-28" />
              <th scope="col" className="whitespace-nowrap px-4 py-2.5 text-right font-medium sm:px-5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)] text-gray-1200">
            {pagedRows.map(({ group, assessment, members, progress }) => {
              const memberDisplay = formatMemberShort(members);
              const statusConfig = STATUS_CONFIG[assessment.status] ?? STATUS_CONFIG.Pending;

              return (
                <tr
                  key={`${group.id}-${assessment.taskName}`}
                  onClick={() => openDrawer(assessment)}
                  className="transition-colors duration-150 hover:bg-[var(--color-surface-muted)] cursor-pointer"
                >
                  <td className="px-4 py-3.5 sm:px-5">
                    <span className={cn(badgeStyles.badge, "inline-flex h-7 min-w-[2.25rem] items-center justify-center px-2 font-mono text-xs font-semibold tabular-nums text-gray-1200")}>
                      {group.id}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 sm:px-5">
                    <p className="font-medium text-gray-1200 truncate">{group.name}</p>
                    <p className="text-xs text-gray-1100 truncate mt-0.5">{assessment.taskName}</p>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-gray-1100 sm:px-5">
                    {group.className}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
                    <span className="font-medium text-gray-1200">{memberDisplay}</span>
                    <span className="ml-1.5 text-xs text-gray-1100 tabular-nums">({members.length})</span>
                  </td>

                  <td className="px-4 py-3.5 sm:px-5">
                    <div className="flex items-center gap-2.5">
                      <div className={cn("h-2 w-20 rounded-full overflow-hidden", statusConfig.trackClass)}>
                        <div
                          className={cn("h-full rounded-full", statusConfig.dotClass)}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs tabular-nums text-gray-1100 font-medium">
                        {progress}%
                      </span>
                      <span className="text-[11px] text-gray-1100">
                        ({assessment.milestones.filter((m) => m.completed).length}/{assessment.milestones.length})
                      </span>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
                    <span
                      className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", statusConfig.badgeClass)}
                    >
                      <span className={cn("size-1.5 rounded-full", statusConfig.dotClass)} aria-hidden="true" />
                      {statusConfig.label}
                    </span>
                  </td>

                  <td
                    className="whitespace-nowrap px-4 py-3 sm:px-5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className={cn("flex items-center gap-1.5", scoresHidden && "invisible")}>
                      <Input
                        type="number"
                        min={0}
                        max={assessment.maxScore}
                        step="any"
                        defaultValue={assessment.score !== null ? String(assessment.score) : ""}
                        onBlur={(e: ChangeEvent<HTMLInputElement>) =>
                          handleInlineScoreChange(group.id, assessment.taskName, e.target.value, assessment.maxScore)
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.currentTarget.blur();
                          }
                        }}
                        placeholder="—"
                        aria-label={`Score for group ${group.id}`}
                        className="h-8 w-14 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 text-center text-sm font-semibold tabular-nums text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                      <span className="text-xs text-gray-1100 tabular-nums">/ {assessment.maxScore}</span>
                    </div>
                  </td>

                  <td
                    className="whitespace-nowrap px-4 py-2.5 text-right sm:px-5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        type="button"
                        onClick={() => openDrawer(assessment)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-xs font-medium text-gray-1200 transition-colors hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Pencil className="size-3 text-gray-1100" />
                        <span>Score Task</span>
                      </Button>

                      <Menu.Root>
                        <Menu.Trigger
                          aria-label={`More actions for group ${group.id}`}
                          className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-gray-1100 transition-[background-color,color,scale] duration-150 ease-out hover:bg-gray-200 hover:text-gray-1200 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <MoreHorizontal className="size-4" strokeWidth={1.75} aria-hidden="true" />
                        </Menu.Trigger>
                        <Menu.Portal>
                          <Menu.Positioner side="bottom" align="end" sideOffset={4} collisionPadding={8} className="z-50">
                            <Menu.Popup className="min-w-44 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1 text-gray-1200 shadow-[var(--shadow-md)] outline-none">
                              <Menu.Item
                                onClick={() => openDrawer(assessment)}
                                className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm text-gray-1200 outline-none data-highlighted:bg-gray-200"
                              >
                                <Pencil className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                                <span>Score Task</span>
                              </Menu.Item>
                              <Menu.Item
                                onClick={() => handleQuickStatus(group.id, assessment.taskName, "Completed")}
                                className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm text-gray-1200 outline-none data-highlighted:bg-gray-200"
                              >
                                <CheckCircle2 className="size-3.5 text-emerald-600" strokeWidth={1.75} aria-hidden="true" />
                                <span>Mark as Completed</span>
                              </Menu.Item>
                              <Menu.Item
                                onClick={() => handleQuickStatus(group.id, assessment.taskName, "Needs Revision")}
                                className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm text-gray-1200 outline-none data-highlighted:bg-gray-200"
                              >
                                <Clock className="size-3.5 text-rose-600" strokeWidth={1.75} aria-hidden="true" />
                                <span>Mark Needs Revision</span>
                              </Menu.Item>
                              <div role="separator" className="my-1 border-t border-[var(--color-border)]" />
                              <Menu.Item
                                onClick={() => handleSyncScoreToStudents(assessment)}
                                className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm text-blue-600 outline-none data-highlighted:bg-blue-50 data-highlighted:text-blue-700"
                              >
                                <Sparkles className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                                <span>Sync score to members</span>
                              </Menu.Item>
                            </Menu.Popup>
                          </Menu.Positioner>
                        </Menu.Portal>
                      </Menu.Root>
                    </div>
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-12 text-center text-sm text-gray-1100">
                  No group tasks match this filter. Click &ldquo;Add Task&rdquo; to create a new task.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </DashboardTable>

      {notification && (
        <p className="sr-only" role="status" aria-live="polite">
          {notification}
        </p>
      )}

      <Dialog.Root open={addTaskOpen} onOpenChange={setAddTaskOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30 transition-opacity" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1 shadow-[var(--shadow-xl)] outline-none">
            <div className="flex items-center justify-between px-3 pt-2 pb-2.5">
              <div>
                <Dialog.Title className="text-base font-semibold text-gray-1200">
                  Add Group Task
                </Dialog.Title>
                <Dialog.Description className="text-xs text-gray-1100 mt-0.5">
                  Create a new task or project for student groups to execute and score.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Close dialog"
                className="inline-flex size-7 items-center justify-center rounded-md text-gray-1100 hover:bg-gray-300/60 hover:text-gray-1200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
              >
                <X className="size-4" aria-hidden="true" />
              </Dialog.Close>
            </div>

            <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 shadow-xs">
              <form onSubmit={handleCreateTask} className="space-y-4">
              <label className="grid gap-1.5 text-sm font-medium text-gray-1100">
                Task Title
                <Input
                  required
                  autoFocus
                  name="title"
                  placeholder="e.g. Science Fair Project, Community Survey"
                  className={inputClass}
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1.5 text-sm font-medium text-gray-1100">
                  Target Class
                  <select
                    name="className"
                    defaultValue="All"
                    className={inputClass}
                  >
                    <option value="All">All classes</option>
                    {classOptions.filter((c) => c !== "All").map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className={cn("grid gap-1.5 text-sm font-medium text-gray-1100", scoresHidden && "invisible")}>
                  Max Score
                  <Input
                    type="number"
                    min={1}
                    required
                    name="maxScore"
                    defaultValue="100"
                    className={inputClass}
                  />
                </label>
              </div>

              <label className="grid gap-1.5 text-sm font-medium text-gray-1100">
                Due Date
                <Input
                  type="date"
                  name="dueDate"
                  defaultValue="2026-12-25"
                  className={inputClass}
                />
              </label>

              <label className="grid gap-1.5 text-sm font-medium text-gray-1100">
                Instructions & Deliverables
                <textarea
                  name="description"
                  rows={2}
                  placeholder="Key deliverables, guidelines, and expectations for the group..."
                  className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 text-sm text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>

              <div>
                <label className="text-xs font-semibold text-gray-1100 block mb-1">
                  Default Tracking Milestones (Included automatically)
                </label>
                <div className="space-y-1.5 text-xs text-gray-1200 bg-[var(--color-surface-muted)] p-3 rounded-lg border border-[var(--color-border)]">
                  <div className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span>1. Topic approval & research plan</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span>2. Progress draft & methodology</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span>3. Project deliverable / prototype</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span>4. Final presentation & evaluation</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--color-border)]">
                <Button
                  type="button"
                  onClick={() => setAddTaskOpen(false)}
                  className="inline-flex h-9 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-medium text-gray-1200 hover:bg-gray-200"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="btn-elevated inline-flex h-9 items-center justify-center gap-1.5 px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Plus className="size-4" />
                  <span>Create Task</span>
                </Button>
              </div>
            </form>
          </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>

      <ResponsiveDrawer
        open={activeDrawer !== null}
        onOpenChange={(open) => {
          if (!open) closeDrawer();
        }}
        desktopWidth="max-w-lg"
      >
        {drawerDraft && (() => {
          const group = groups.find((g) => g.id === drawerDraft.groupId);
          const members = group?.studentIds?.length
            ? students.filter((s) => group.studentIds.includes(s.studentId))
            : [];
          const progress = getProgressPercent(drawerDraft.milestones);

          return (
            <>
              <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="inline-flex h-8 min-w-[2.5rem] items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 font-mono text-sm font-semibold tabular-nums text-gray-1200">
                    {drawerDraft.groupId}
                  </span>
                  <div className="min-w-0">
                    <ResponsiveDrawerTitle className="truncate text-base font-semibold text-gray-1200">
                      Score Task — {group?.name ?? drawerDraft.groupId}
                    </ResponsiveDrawerTitle>
                    <p className="text-xs text-gray-1100 truncate mt-0.5">
                      {drawerDraft.taskName}{!scoresHidden && ` · Max ${drawerDraft.maxScore} pts`}
                    </p>
                  </div>
                </div>
                <ResponsiveDrawerClose
                  aria-label="Close evaluation sheet"
                  className="grid size-8 place-items-center rounded-md text-gray-1100 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-4" aria-hidden="true" />
                </ResponsiveDrawerClose>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6 overscroll-contain" data-vaul-no-drag>
                        <div className="grid grid-cols-2 gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4">
                          <div>
                            <label className="text-xs font-semibold text-gray-1100 block mb-1">
                              Task Status
                            </label>
                            <Select.Root
                              value={drawerDraft.status}
                              onValueChange={(val) => {
                                if (!val) return;
                                setDrawerDraft((prev) =>
                                  prev ? { ...prev, status: val as GroupCheckStatus } : null
                                );
                              }}
                            >
                              <Select.Trigger className={selectTriggerClass}>
                                <Select.Value />
                                <Select.Icon>
                                  <ChevronDown className="size-4 text-gray-1100" />
                                </Select.Icon>
                              </Select.Trigger>
                              <Select.Portal>
                                <Select.Positioner sideOffset={4} className="z-50">
                                  <Select.Popup className="min-w-[var(--anchor-width)] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1 shadow-[var(--shadow-md)]">
                                    {ALL_STATUSES.map((status) => (
                                      <Select.Item
                                        key={status}
                                        value={status}
                                        className="flex min-h-8 cursor-pointer items-center justify-between rounded-md px-2.5 text-sm text-gray-1200 outline-none data-highlighted:bg-gray-200"
                                      >
                                        <Select.ItemText>{status}</Select.ItemText>
                                        <Select.ItemIndicator>
                                          <Check className="size-3.5 text-gray-1200" />
                                        </Select.ItemIndicator>
                                      </Select.Item>
                                    ))}
                                  </Select.Popup>
                                </Select.Positioner>
                              </Select.Portal>
                            </Select.Root>
                          </div>

                          <div className={scoresHidden ? "invisible" : undefined}>
                            <label className="text-xs font-semibold text-gray-1100 block mb-1">
                              Group Score (/ {drawerDraft.maxScore})
                            </label>
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                min={0}
                                max={drawerDraft.maxScore}
                                step="any"
                                value={drawerDraft.score !== null ? String(drawerDraft.score) : ""}
                                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                                  const v = e.target.value.trim() === "" ? null : Number(e.target.value);
                                  setDrawerDraft((prev) => (prev ? {
                                    ...prev,
                                    score: v,
                                    status: v !== null ? "Completed" : prev.status,
                                  } : null));
                                }}
                                placeholder="0"
                                className="h-9 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-base font-semibold tabular-nums text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-2.5">
                            <h3 className="text-sm font-semibold text-gray-1200 flex items-center gap-2">
                              <ListChecks className="size-4 text-gray-1100" />
                              <span>Task Milestones Tracking</span>
                            </h3>
                            <span className="font-mono text-xs font-semibold text-gray-1100 tabular-nums">
                              {progress}% ({drawerDraft.milestones.filter((m) => m.completed).length}/{drawerDraft.milestones.length})
                            </span>
                          </div>

                          <div className="divide-y divide-[var(--color-border)] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
                            {drawerDraft.milestones.map((m) => (
                              <label
                                key={m.id}
                                className="flex items-center gap-3 p-3 cursor-pointer hover:bg-[var(--color-surface-muted)] transition-colors text-sm"
                              >
                                <input
                                  type="checkbox"
                                  checked={m.completed}
                                  onChange={(e) => {
                                    const checked = e.target.checked;
                                    setDrawerDraft((prev) => {
                                      if (!prev) return null;
                                      const updatedMilestones = prev.milestones.map((item) =>
                                        item.id === m.id ? { ...item, completed: checked } : item
                                      );
                                      const allDone = updatedMilestones.every((item) => item.completed);
                                      return {
                                        ...prev,
                                        milestones: updatedMilestones,
                                        status: allDone && prev.score !== null ? "Completed" : prev.status,
                                      };
                                    });
                                  }}
                                  className="size-4 rounded border-gray-300 text-gray-900 focus:ring-ring cursor-pointer"
                                />
                                <span
                                  className={cn("flex-1 select-none",
                                    m.completed ? "line-through text-gray-1100" : "text-gray-1200 font-medium",
                                  )}
                                >
                                  {m.title}
                                </span>
                                {m.completed && <Check className="size-4 text-emerald-600 shrink-0" />}
                              </label>
                            ))}
                          </div>
                        </div>

                        <div className={scoresHidden ? "invisible" : undefined}>
                          <h3 className="text-sm font-semibold text-gray-1200 mb-2.5">
                            Rubric Criteria Scoring
                          </h3>
                          <div className="space-y-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5">
                            {drawerDraft.rubric.map((r, idx) => (
                              <div key={r.name} className="flex items-center justify-between gap-3 text-sm">
                                <span className="text-gray-1200 font-medium truncate flex-1">{r.name}</span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <Input
                                    type="number"
                                    min={0}
                                    max={r.maxScore}
                                    value={String(r.score)}
                                    onChange={(e: ChangeEvent<HTMLInputElement>) => {
                                      const newScore = Number(e.target.value) || 0;
                                      setDrawerDraft((prev) => {
                                        if (!prev) return null;
                                        const nextRubric = [...prev.rubric];
                                        nextRubric[idx] = { ...r, score: Math.min(newScore, r.maxScore) };
                                        const sum = nextRubric.reduce((acc, curr) => acc + curr.score, 0);
                                        return {
                                          ...prev,
                                          rubric: nextRubric,
                                          score: sum,
                                          status: "Completed",
                                        };
                                      });
                                    }}
                                    className="h-8 w-16 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 text-center text-sm tabular-nums text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  />
                                  <span className="text-xs text-gray-1100 tabular-nums">/ {r.maxScore}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="text-sm font-semibold text-gray-1200 block mb-1.5">
                            Teacher Feedback & Comments
                          </label>
                          <textarea
                            rows={3}
                            value={drawerDraft.feedback}
                            onChange={(e) =>
                              setDrawerDraft((prev) => (prev ? { ...prev, feedback: e.target.value } : null))
                            }
                            placeholder="Leave feedback on group collaboration, report quality, or revision notes..."
                            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        </div>

                        <div>
                          <h3 className="text-sm font-semibold text-gray-1200 mb-2">
                            Group Members ({members.length})
                          </h3>
                          {members.length === 0 ? (
                            <p className="text-xs text-gray-1100 italic">No students assigned to this group yet.</p>
                          ) : (
                            <div className="divide-y divide-[var(--color-border)] rounded-lg border border-[var(--color-border)] overflow-hidden bg-[var(--color-surface)]">
                              {members.map((s, idx) => (
                                <div key={s.studentId} className="flex items-center justify-between p-2.5 text-xs">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-gray-200 font-mono text-[10px] tabular-nums text-gray-1100">
                                      {s.number || idx + 1}
                                    </span>
                                    <span className="font-medium text-gray-1200 truncate">{s.name}</span>
                                  </div>
                                  <span className="font-mono text-gray-1100">{s.studentId}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="mt-3">
                            <Button
                              type="button"
                              onClick={() => handleSyncScoreToStudents(drawerDraft)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-medium text-gray-1200 hover:bg-gray-200"
                            >
                              <Sparkles className="size-3.5 text-blue-600" />
                              <span>Sync score to all {members.length} members</span>
                            </Button>
                            {syncFeedback && (
                              <p className="mt-1 text-xs text-blue-600 font-medium">{syncFeedback}</p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-[var(--color-border)] px-6 py-4 bg-[var(--color-surface)] pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
                        <Button
                          type="button"
                          onClick={closeDrawer}
                          className="inline-flex h-9 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-medium text-gray-1200 hover:bg-gray-200"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          onClick={handleSaveDrawer}
                          className="btn-elevated inline-flex h-9 items-center justify-center gap-1.5 px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Save className="size-4" />
                          <span>Save Score</span>
                        </Button>
                      </div>
                    </>
                  );
                })()}
      </ResponsiveDrawer>
    </div>
  );
}
