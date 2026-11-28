"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Check,
  CircleCheck,
  MoreHorizontal,
  RefreshCw,
  Users,
  X,
} from "lucide-react";
import { Button } from "@base-ui/react/button";
import { Menu } from "@base-ui/react/menu";
import { ScoreSummary } from "./ScoreSummary";
import { useScoreVisibility } from "./ScoreVisibility";
import { SaveButton, paintSaveFeedback, saveFeedbackCycle } from "./SaveButton";
import { SubmissionScoreCell } from "./SubmissionScoreCell";
import { DashboardSelect } from "./DashboardSelect";
import { getMemberClasses, GroupMemberClasses } from "./GroupMemberClasses";
import { GroupMemberAvatars } from "./GroupMemberAvatars";
import { ResponsiveDrawer, ResponsiveDrawerClose, ResponsiveDrawerTitle } from "./ResponsiveDrawer";
import {
  DashboardSortHeader,
  DashboardTable,
  useDashboardPagination,
  DashboardTableFooter,
  type SortDirection,
} from "./DashboardTable";
import { DashboardTableToolbar } from "./DashboardTableToolbar";
import { cn } from "@/lib/utils";
import motion from "./dashboard-motion.module.css";
import layout from "./score-overview.module.css";
import badgeStyles from "./group-id-badge.module.css";
import { exportTableCsv, readTableCsv } from "@/lib/table-csv";
import { type ActivityGroup, type Student } from "@/lib/demo/seed";
import type { GroupScoreEntry, GroupScoresMap } from "@/lib/demo/types";
import { useGroups, saveGroupScores, useGroupScores } from "@/lib/hooks/useGroups";
import { saveScores as persistStudentScores, useScores } from "@/lib/hooks/useScores";
import { useActionFeedback } from "@/lib/hooks/useActionFeedback";
import { useStudents } from "@/lib/hooks/useStudents";
import { useAssignments } from "@/lib/hooks/useAssignments";

export type { GroupScoreEntry } from "@/lib/demo/types";

const cellKey = (assignmentId: number, groupId: string) => `${assignmentId}:${groupId}`;

export function GroupOverviewTable() {
  const { scoresHidden } = useScoreVisibility();
  const { assignments: allAssignments, isLoading: assignmentsLoading, storageError: assignmentError } = useAssignments();
  const { groups, isLoading: groupsLoading } = useGroups();
  const {
    groupScores: remoteGroupScores,
    isLoading: groupScoresLoading,
    isError: groupScoresError,
    mutate: mutateGroupScores,
  } = useGroupScores();
  const { scores: remoteStudentScores, mutate: mutateScores } = useScores();
  const { students } = useStudents();
  const [groupScores, setGroupScores] = useState<GroupScoresMap>(() => remoteGroupScores);
  const [savedScores, setSavedScores] = useState<GroupScoresMap>(() => remoteGroupScores);
  const hasUserEdited = useRef(false);
  const ready =
    (!groupsLoading && !groupScoresLoading) ||
    Object.keys(groupScores).length > 0 ||
    Object.keys(remoteGroupScores).length > 0;

  const [className, setClassName] = useState<string>("All");
  const [assignmentId, setAssignmentId] = useState<number>(0);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [query, setQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [memberGroupId, setMemberGroupId] = useState<string | null>(null);

  const [notification, setNotification] = useState<string>("");
  const [storageError, setStorageError] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const { feedbackVisible: markedAll, showFeedback: showMarkedAll } = useActionFeedback();
  const saveInFlight = useRef(false);

  type SortKey = "id" | "name" | "className" | "totalScore" | "submissionRate";
  const [sortKey, setSortKey] = useState<SortKey | null>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  useEffect(() => {
    if (groupsLoading || groupScoresLoading) return;
    const frame = requestAnimationFrame(() => {
      if (!hasUserEdited.current) {
        setGroupScores({ ...remoteGroupScores });
      }
      setSavedScores({ ...remoteGroupScores });
      setStorageError(groupScoresError ? "Saved group scores could not be loaded." : "");
    });
    return () => cancelAnimationFrame(frame);
  }, [groupsLoading, groupScoresLoading, remoteGroupScores, groupScoresError]);

  const classOptions = useMemo(() => {
    const fromGroups = groups.map((g) => g.className);
    const fromAssignments = allAssignments.map((a) => a.className);
    const set = new Set(["All", ...fromGroups, ...fromAssignments]);
    return Array.from(set).filter(Boolean);
  }, [groups, allAssignments]);

  const categoryOptions = [...new Set(allAssignments.map(({ type }) => type))].filter(Boolean).sort();
  const relevantAssignments = useMemo(() => {
    return allAssignments.filter((item) =>
      (className === "All" || item.className === className) &&
      (categoryFilter === "All" || item.type === categoryFilter),
    );
  }, [allAssignments, categoryFilter, className]);

  const selectedAssignments = useMemo(() => {
    if (assignmentId === 0) return relevantAssignments;
    return relevantAssignments.filter((a) => a.id === assignmentId);
  }, [relevantAssignments, assignmentId]);

  const syncAssignments = selectedAssignments.filter(({ type }) => type === "Group");

  const studentsMap = useMemo(() => {
    const map = new Map<string, Student>();
    students.forEach((s) => map.set(s.studentId, s));
    return map;
  }, [students]);

  const targetGroups = useMemo(() => {
    return groups.filter((g) => className === "All" || g.className === className);
  }, [groups, className]);

  type GroupRow = {
    group: ActivityGroup;
    members: Student[];
    assignmentCells: Record<number, GroupScoreEntry>;
    totalScore: number;
    maxPossibleScore: number;
    submittedCount: number;
    gradedCount: number;
  };

  const rows: GroupRow[] = useMemo(() => {
    return targetGroups.map((group) => {
      const members = group.studentIds
        .map((id) => studentsMap.get(id))
        .filter((s): s is Student => s !== undefined);

      let totalScore = 0;
      let maxPossibleScore = 0;
      let submittedCount = 0;
      let gradedCount = 0;
      const assignmentCells: Record<number, GroupScoreEntry> = {};

      selectedAssignments.forEach((assignment) => {
        const key = cellKey(assignment.id, group.id);
        const cell = groupScores[key] ?? { score: "", submitted: false };
        assignmentCells[assignment.id] = cell;

        maxPossibleScore += assignment.score;
        if (cell.submitted) submittedCount++;
        const num = Number(cell.score);
        if (cell.score.trim() !== "" && Number.isFinite(num) && num >= 0) {
          totalScore += num;
          gradedCount++;
        }
      });

      return {
        group,
        members,
        assignmentCells,
        totalScore,
        maxPossibleScore,
        submittedCount,
        gradedCount,
      };
    });
  }, [targetGroups, selectedAssignments, groupScores, studentsMap]);

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      // Status filter
      if (statusFilter === "Submitted") {
        if (row.submittedCount === 0) return false;
      } else if (statusFilter === "Pending") {
        if (selectedAssignments.length > 0 && row.submittedCount === selectedAssignments.length) return false;
      } else if (statusFilter === "Graded") {
        if (row.gradedCount === 0) return false;
      }

      // Query filter
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      const memberDetails = row.members.map(({ name, className }) => `${name} ${className}`).join(" ").toLowerCase();
      return (
        row.group.id.toLowerCase().includes(q) ||
        row.group.name.toLowerCase().includes(q) ||
        row.group.className.toLowerCase().includes(q) ||
        row.group.description.toLowerCase().includes(q) ||
        memberDetails.includes(q)
      );
    });
  }, [rows, query, statusFilter, selectedAssignments]);

  // Sort rows
  const visibleRows = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "id") {
        cmp = a.group.id.localeCompare(b.group.id, undefined, { numeric: true });
      } else if (sortKey === "name") {
        cmp = a.group.name.localeCompare(b.group.name);
      } else if (sortKey === "className") {
        cmp = getMemberClasses(a.members).join(", ").localeCompare(
          getMemberClasses(b.members).join(", "), undefined, { numeric: true },
        );
      } else if (sortKey === "totalScore") {
        cmp = a.totalScore - b.totalScore;
      } else if (sortKey === "submissionRate") {
        cmp = a.submittedCount - b.submittedCount;
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDirection]);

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

  const changed = useMemo(() => {
    const keys = new Set([...Object.keys(groupScores), ...Object.keys(savedScores)]);
    for (const k of keys) {
      const g = groupScores[k];
      const s = savedScores[k];
      if (g?.score !== s?.score || g?.submitted !== s?.submitted || g?.note !== s?.note) {
        return true;
      }
    }
    return false;
  }, [groupScores, savedScores]);

  function handleScoreChange(assignmentId: number, groupId: string, value: string, maxScore: number) {
    const key = cellKey(assignmentId, groupId);
    const existing = groupScores[key] ?? { score: "", submitted: false };
    const num = Number(value);
    if (value.trim() !== "" && (!Number.isFinite(num) || num < 0 || num > maxScore)) {
      return;
    }

    const nextScore = value.trim();
    // Auto-mark as submitted if a valid score is entered
    const isSubmitted = nextScore !== "" ? true : existing.submitted;

    hasUserEdited.current = true;
    setGroupScores((prev) => ({
      ...prev,
      [key]: {
        ...existing,
        score: nextScore,
        submitted: isSubmitted,
        submittedAt: isSubmitted && !existing.submittedAt ? new Date().toISOString().slice(0, 10) : existing.submittedAt,
      },
    }));
    setConfirmed(false);
  }

  function handleToggleSubmission(assignmentId: number, groupId: string) {
    const key = cellKey(assignmentId, groupId);
    const existing = groupScores[key] ?? { score: "", submitted: false };
    const nextSubmitted = !existing.submitted;

    hasUserEdited.current = true;
    setGroupScores((prev) => ({
      ...prev,
      [key]: {
        ...existing,
        submitted: nextSubmitted,
        submittedAt: nextSubmitted ? new Date().toISOString().slice(0, 10) : undefined,
      },
    }));
    setConfirmed(false);
  }

  function markAllSubmitted(rowsToMark: GroupRow[]) {
    const next = { ...groupScores };
    const submittedAt = new Date().toISOString().slice(0, 10);
    let count = 0;

    for (const { group } of rowsToMark) {
      for (const assignment of selectedAssignments) {
        const key = cellKey(assignment.id, group.id);
        const existing = next[key];
        if (existing?.submitted) continue;
        next[key] = { ...existing, score: existing?.score ?? "", submitted: true, submittedAt };
        count++;
      }
    }

    if (count > 0) {
      hasUserEdited.current = true;
      setGroupScores(next);
      setConfirmed(false);
    }
    setNotification(count ? `Marked ${count} group submissions.` : "All selected group submissions are already marked.");
  }

  async function saveScores(event?: FormEvent) {
    if (event) event.preventDefault();
    if (!ready || saveInFlight.current) return;

    saveInFlight.current = true;
    setIsSaving(true);
    setConfirmed(false);
    setNotification("");

    const feedbackComplete = saveFeedbackCycle();
    try {
      await paintSaveFeedback();
      const response = await saveGroupScores(groupScores);
      await mutateGroupScores(response, { revalidate: false });
      setSavedScores(response.groupScores);
      setGroupScores(response.groupScores);
      hasUserEdited.current = false;
      await feedbackComplete;
      setConfirmed(true);
      setStorageError("");
      setNotification("Group overview scores saved.");
    } catch {
      setStorageError("Could not save group scores. Try again.");
    } finally {
      saveInFlight.current = false;
      setIsSaving(false);
    }
  }

  // Sync group scores to student records in Score Entry
  async function syncScoresToStudents() {
    if (!ready || isSyncing || !syncAssignments.length) return;
    setIsSyncing(true);
    setNotification("");

    try {
      const currentStudentScores = { ...remoteStudentScores };
      let syncCount = 0;

      targetGroups.forEach((group) => {
        if (!group.studentIds?.length) return;

        syncAssignments.forEach((assignment) => {
          const key = cellKey(assignment.id, group.id);
          const entry = groupScores[key];
          if (entry?.score !== undefined && entry.score.trim() !== "") {
            group.studentIds.forEach((studentId) => {
              const studentScoreKey = `${assignment.id}:${studentId}`;
              currentStudentScores[studentScoreKey] = entry.score.trim();
              syncCount++;
            });
          }
        });
      });

      const response = await persistStudentScores(currentStudentScores);
      await mutateScores(response, { revalidate: false });

      setNotification(`Synced ${syncCount} scores across group members into Student Score Entry.`);
    } catch {
      setStorageError("Failed to sync scores to student records.");
    } finally {
      setIsSyncing(false);
    }
  }

  function handleExportCsv() {
    const csvHeaders = [
      "Group ID",
      "Group Name",
      "Class",
      "Members",
      ...selectedAssignments.map((a) => `[${a.code}] ${a.assignment} (Max ${a.score})`),
      "Total Score",
    ];

    const rowsData = visibleRows.map((r) => [
      r.group.id,
      r.group.name,
      r.group.className,
      r.members.map((m) => m.name).join(", "),
      ...selectedAssignments.map((a) => {
        const cell = r.assignmentCells[a.id];
        return cell?.score !== "" ? cell.score : cell?.submitted ? "Submitted" : "-";
      }),
      `${r.totalScore} / ${r.maxPossibleScore}`,
    ]);

    exportTableCsv("group-overview-scores.csv", [csvHeaders, ...rowsData]);
  }

  async function handleImportCsv(file: File) {
    try {
      const csvHeaders = [
        "Group ID",
        "Group Name",
        "Class",
        "Members",
        ...selectedAssignments.map((a) => `[${a.code}] ${a.assignment} (Max ${a.score})`),
        "Total Score",
      ];
      const records = await readTableCsv(file, csvHeaders);
      const nextScores = { ...groupScores };
      let imported = 0;

      records.forEach((rec) => {
        const groupId = rec[0]?.trim();
        if (!groupId) return;

        selectedAssignments.forEach((a, idx) => {
          const val = rec[4 + idx]?.trim();
          if (!val) return;
          const key = cellKey(a.id, groupId);
          const num = Number(val);
          if (Number.isFinite(num) && num >= 0 && num <= a.score) {
            nextScores[key] = {
              score: String(num),
              submitted: true,
              submittedAt: new Date().toISOString().slice(0, 10),
            };
            imported++;
          } else if (val.toLowerCase() === "submitted" || val === "✓") {
            nextScores[key] = {
              score: "",
              submitted: true,
              submittedAt: new Date().toISOString().slice(0, 10),
            };
            imported++;
          }
        });
      });

      hasUserEdited.current = true;
      setGroupScores(nextScores);
      setConfirmed(false);
      setNotification(`Imported ${imported} scores from CSV. Click Save scores to persist.`);
    } catch {
      setStorageError("Failed to import CSV. Please ensure format matches exported columns.");
    }
  }

  const totalSubmissions = useMemo(() => {
    return rows.reduce((sum, r) => sum + r.submittedCount, 0);
  }, [rows]);

  const totalPossibleSubmissions = useMemo(() => {
    return rows.length * selectedAssignments.length;
  }, [rows, selectedAssignments]);

  const submissionPercentage = totalPossibleSubmissions > 0
    ? Math.round((totalSubmissions / totalPossibleSubmissions) * 100)
    : 0;

  const memberRow = rows.find(({ group }) => group.id === memberGroupId);
  const { pagedRows, pagination } = useDashboardPagination(visibleRows, [query, className, assignmentId, categoryFilter, statusFilter, sortKey, sortDirection]);

  return (
    <form noValidate onSubmit={saveScores} className={layout.form}>
      <div className={layout.toolbar}>
        <div className={layout.filters}>
          <DashboardSelect
            disabled={isSaving}
            label="Group class"
            value={className}
            options={classOptions.map((c) => ({ value: c, label: c === "All" ? "All classes" : c }))}
            onChange={(val) => {
              setClassName(val);
              setAssignmentId(0);
              setQuery("");
            }}
          />

          <DashboardSelect
            disabled={isSaving}
            label="Assignment / Task"
            value={String(assignmentId)}
            options={[
              { value: "0", label: "All assignments" },
              ...relevantAssignments.map((a) => ({
                value: String(a.id),
                label: `${a.code} · ${a.assignment}`,
              })),
            ]}
            onChange={(val) => setAssignmentId(Number(val))}
          />
          <DashboardSelect
            disabled={isSaving}
            label="Category"
            value={categoryFilter}
            options={[{ value: "All", label: "All types" }, ...categoryOptions.map((type) => ({ value: type, label: type }))]}
            onChange={(value) => { setCategoryFilter(value); setAssignmentId(0); }}
          />
        </div>

        <div className={cn(layout.actions, layout.stretchActions)}>
          <SaveButton
            type="button"
            variant="secondary"
            label="Mark All Submitted"
            displayLabel="Mark all"
            successLabel="All marked"
            height="h-10"
            reserveIcon
            disabled={!ready || isSaving || !visibleRows.length || !selectedAssignments.length}
            state={markedAll ? "saved" : "idle"}
            idleIcon={<CircleCheck className="size-3.5 text-emerald-600" aria-hidden="true" />}
            onClick={() => {
              markAllSubmitted(visibleRows);
              showMarkedAll();
            }}
          />

          <Button
            type="button"
            disabled={!ready || isSyncing || isSaving || !syncAssignments.length}
            onClick={syncScoresToStudents}
            aria-label="Sync to Students"
            title="Sync scores from Group assignments to student records"
            className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-medium text-gray-1200 transition-colors hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            <RefreshCw className={cn("size-3.5", isSyncing && "animate-spin text-blue-600")} />
            <span>Sync</span>
          </Button>

          <SaveButton
            label="Save scores"
            displayLabel="Save"
            height="h-10"
            reserveIcon
            disabled={!ready || !rows.length || !selectedAssignments.length}
            state={isSaving ? "saving" : confirmed && !changed ? "saved" : "idle"}
          />
        </div>
      </div>

      <span role="status" className="sr-only">{changed ? "Unsaved changes" : ""}</span>
      <ScoreSummary className="grid-cols-3" items={[
        { label: "Groups", value: rows.length },
        { label: "Assignments", value: selectedAssignments.length },
        { label: "Submissions", value: `${totalSubmissions}/${totalPossibleSubmissions} (${submissionPercentage}%)` },
      ]} />

      {!assignmentsLoading && !selectedAssignments.length && !assignmentError && (
        <p className="text-sm text-gray-1100">No assignments match the selected class and category.</p>
      )}
      <fieldset disabled={!ready || assignmentsLoading || isSaving} className="min-w-0 border-0 p-0">
        <legend className="sr-only">Group Assignment Submissions and Score Overview</legend>

        <DashboardTable showScoreToggle pagination={pagination}
          title="Group Overview"
          toolbar={
            <DashboardTableToolbar
              noun="group score"
              plural="group scores"
              query={query}
              onQueryChange={setQuery}
              filter={statusFilter}
              onFilterChange={setStatusFilter}
              filterOptions={[
                { value: "All", label: "All groups" },
                { value: "Submitted", label: "Submitted" },
                { value: "Pending", label: "Pending" },
                { value: "Graded", label: "Graded" },
              ]}
              addDisabled={scoresHidden || !pagedRows.length || !selectedAssignments.length}
              onAdd={() => {
                const first = pagedRows[0]?.group.id;
                const firstAssignment = selectedAssignments[0]?.id;
                if (first && firstAssignment) {
                  const input = document.getElementById(`score-input-${firstAssignment}-${first}`);
                  input?.focus();
                }
              }}
              onExport={handleExportCsv}
              onImport={handleImportCsv}
            />
          }
          footer={
            <DashboardTableFooter
              count={visibleRows.length}
              label={visibleRows.length === 1 ? "group" : "groups"}
              suffix={query || statusFilter !== "All" ? "filtered" : undefined}
            />
          }
        >
          <table className="w-full min-w-[56rem] border-collapse text-left text-sm">
            <thead className="text-xs text-gray-1100">
              <tr className="border-b border-[var(--color-border)]">
                <DashboardSortHeader
                  label="Group"
                  sortKey="id"
                  currentSortKey={sortKey}
                  direction={sortDirection}
                  onSort={toggleSort}
                />

                <DashboardSortHeader
                  label="Member classes"
                  align="center"
                  sortKey="className"
                  currentSortKey={sortKey}
                  direction={sortDirection}
                  onSort={toggleSort}
                />

                <th scope="col" className="px-4 py-3 text-center font-medium sm:px-5">
                  Members
                </th>

                {selectedAssignments.map((assignment) => (
                  <th
                    key={assignment.id}
                    scope="col"
                    className="min-w-28 px-3 py-3 font-medium text-center"
                  >
                    <div className="flex flex-col items-center">
                      <span
                        title={assignment.assignment}
                        className="inline-flex items-center gap-1 font-semibold text-gray-1200 cursor-help"
                      >
                        <Users className="size-3 text-blue-600 dark:text-blue-400" />
                        <span>{assignment.code}</span>
                      </span>
                      <span className="mt-0.5 truncate text-[11px] font-normal text-gray-1100 max-w-24">
                        {assignment.assignment}
                      </span>
                      <span className="text-[10px] tabular-nums text-gray-1100 font-normal">
                        {scoresHidden ? "" : `Max. ${assignment.score}`}
                      </span>
                    </div>
                  </th>
                ))}

                <DashboardSortHeader
                  label="Total Score"
                  align="center"
                  sortKey="totalScore"
                  currentSortKey={sortKey}
                  direction={sortDirection}
                  onSort={toggleSort}
                />

                <DashboardSortHeader
                  label="Submissions"
                  sortKey="submissionRate"
                  currentSortKey={sortKey}
                  direction={sortDirection}
                  onSort={toggleSort}
                />

                <th scope="col" className="px-4 py-3 text-right font-medium sm:px-5">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--color-border)] text-gray-1200">
              {pagedRows.map((r) => {
                const group = r.group;
                return (
                  <tr
                    key={group.id}
                    className="hover:bg-[var(--color-surface-muted)] transition-colors"
                  >
                    <td className="min-w-36 px-4 py-3.5 sm:px-5">
                      <div className="flex items-center gap-2">
                        <span className={cn(badgeStyles.badge, "inline-flex size-7 shrink-0 items-center justify-center text-xs font-bold tabular-nums text-gray-1200")}>
                          {group.id}
                        </span>
                        <div>
                          <span className="font-medium text-gray-1200 block text-xs">
                            {group.name}
                          </span>
                          <span className="text-[11px] text-gray-1100 truncate block max-w-32">
                            {group.description || "Project group"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-center sm:px-5">
                      <GroupMemberClasses members={r.members} />
                    </td>

                    <td className="px-4 py-3.5 text-center sm:px-5">
                      <GroupMemberAvatars groupId={group.id} members={r.members} onOpen={() => setMemberGroupId(group.id)} />
                    </td>

                    {selectedAssignments.map((assignment) => {
                      const cell = r.assignmentCells[assignment.id] ?? {
                        score: "",
                        submitted: false,
                      };
                      const inputId = `score-input-${assignment.id}-${group.id}`;

                      return (
                        <td
                          key={assignment.id}
                          className="px-2 py-2.5 text-center whitespace-nowrap"
                        >
                          <SubmissionScoreCell
                            inputId={inputId}
                            label={`Group ${group.id} · ${assignment.assignment}`}
                            score={cell.score}
                            maxScore={assignment.score}
                            submitted={cell.submitted}
                            scoresHidden={scoresHidden}
                            onToggleSubmitted={() => handleToggleSubmission(assignment.id, group.id)}
                            onScoreChange={(value) => handleScoreChange(assignment.id, group.id, value, assignment.score)}
                          />
                        </td>
                      );
                    })}

                    <td className="whitespace-nowrap px-4 py-3.5 text-center text-xs font-semibold tabular-nums sm:px-5">
                      {scoresHidden ? "•••" : (
                        <>
                          <span className="text-gray-1200">{r.totalScore}</span>
                          <span className="text-gray-1100 font-normal"> / {r.maxPossibleScore}</span>
                        </>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-12 overflow-hidden rounded-full bg-gray-200">
                          <div
                            className="h-full bg-gray-1200 transition-all duration-300"
                            style={{
                              width: `${
                                selectedAssignments.length > 0
                                  ? (r.submittedCount / selectedAssignments.length) * 100
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                        <span className="text-xs text-gray-1100 tabular-nums">
                          {r.submittedCount}/{selectedAssignments.length}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-right sm:px-5">
                      <Menu.Root>
                        <Menu.Trigger
                          aria-label={`Actions for group ${group.id}`}
                          className="inline-flex size-8 items-center justify-center rounded-md text-gray-1100 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <MoreHorizontal className="size-4" aria-hidden="true" />
                        </Menu.Trigger>
                        <Menu.Portal>
                          <Menu.Positioner side="bottom" align="end" sideOffset={6} collisionPadding={8} className="z-50">
                            <Menu.Popup
                              aria-label={`Actions for group ${group.id}`}
                              className={cn(
                                "min-w-44 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1 text-gray-1200 shadow-[var(--shadow-md)] outline-none text-xs",
                                motion.menuPopup,
                              )}
                            >
                              <Menu.Item
                                className="flex min-h-8 cursor-pointer items-center gap-2 rounded px-2.5 outline-none data-highlighted:bg-gray-200"
                                disabled={!selectedAssignments.length}
                                onClick={() => markAllSubmitted([r])}
                              >
                                <Check className="size-3.5 text-[var(--color-success)]" />
                                Mark all submitted
                              </Menu.Item>
                              <Menu.Item
                                className="flex min-h-8 cursor-pointer items-center gap-2 rounded px-2.5 outline-none data-highlighted:bg-gray-200"
                                onClick={() => {
                                  // Clear scores for this group in current view
                                  hasUserEdited.current = true;
                                  setGroupScores((prev) => {
                                    const next = { ...prev };
                                    selectedAssignments.forEach((a) => {
                                      const key = cellKey(a.id, group.id);
                                      next[key] = { score: "", submitted: false };
                                    });
                                    return next;
                                  });
                                  setConfirmed(false);
                                  setNotification(`Cleared scores for group ${group.id}.`);
                                }}
                              >
                                <X className="size-3.5 text-gray-1100" />
                                Clear scores
                              </Menu.Item>
                            </Menu.Popup>
                          </Menu.Positioner>
                        </Menu.Portal>
                      </Menu.Root>
                    </td>
                  </tr>
                );
              })}

              {!visibleRows.length && (
                <tr>
                  <td
                    colSpan={selectedAssignments.length + 6}
                    className="px-5 py-10 text-center text-gray-1100"
                  >
                    No groups found matching the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </DashboardTable>
      </fieldset>

      <ResponsiveDrawer open={Boolean(memberRow)} onOpenChange={(open) => { if (!open) setMemberGroupId(null); }}>
        {memberRow && (
          <>
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--color-border)] px-5 py-4">
              <ResponsiveDrawerTitle className="text-base font-semibold text-gray-1200">
                Group {memberRow.group.id} members
              </ResponsiveDrawerTitle>
              <ResponsiveDrawerClose type="button" aria-label="Close members" className="grid size-9 shrink-0 place-items-center rounded-md border border-[var(--color-border)] text-gray-1100 hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-ring">
                <X className="size-4" aria-hidden="true" />
              </ResponsiveDrawerClose>
            </header>
            <ul className="min-h-0 flex-1 divide-y divide-[var(--color-border)] overflow-y-auto overscroll-contain px-5">
              {memberRow.members.map((member) => (
                <li key={member.studentId} className="grid gap-0.5 py-3">
                  <span className="break-words text-sm text-gray-1200">{member.name}</span>
                  <span className="text-xs tabular-nums text-gray-1100">
                    Class {member.className || "—"} · No. {member.number || "—"}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </ResponsiveDrawer>

      {notification && (
        <p role="status" className="text-xs text-[var(--color-success)] font-medium">
          {notification}
        </p>
      )}
      {(storageError || assignmentError) && (
        <p role="alert" className="text-xs text-[var(--color-danger)]">
          {storageError || assignmentError}
        </p>
      )}
    </form>
  );
}
