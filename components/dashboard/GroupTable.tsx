"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type MouseEvent } from "react";
import { Check, ChevronDown, MoreHorizontal, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import { Menu } from "@base-ui/react/menu";
import { Select } from "@base-ui/react/select";
import { type ActivityGroup, type Student } from "@/lib/demo/seed";
import { saveGroups, useGroups } from "@/lib/hooks/useGroups";
import { useStudents } from "@/lib/hooks/useStudents";
import { DashboardSortHeader, DashboardTable, useDashboardPagination, DashboardTableFooter, type SortDirection } from "./DashboardTable";
import { DashboardTableToolbar } from "./DashboardTableToolbar";
import { exportTableCsv, readTableCsv } from "@/lib/table-csv";
import { cn } from "@/lib/utils";
import badgeStyles from "./group-id-badge.module.css";
import { getMemberClasses, GroupMemberClasses } from "./GroupMemberClasses";
import { GroupMemberAvatars } from "./GroupMemberAvatars";
import {
  ResponsiveDrawer,
  ResponsiveDrawerTitle,
  ResponsiveDrawerClose,
} from "./ResponsiveDrawer";

export type { ActivityGroup };

function makeGroupId(number: string, letter: string) {
  return `${number.trim()}${letter.trim().toUpperCase()}`;
}

function resolveGroupMembers(group: ActivityGroup, allStudents: Student[]): Student[] {
  if (group.studentIds && group.studentIds.length > 0) {
    return allStudents.filter((s) => group.studentIds.includes(s.studentId));
  }
  return [];
}

const CLASS_OPTIONS = ["All", "M.1", "M.2"] as const;
type ClassFilter = (typeof CLASS_OPTIONS)[number];

const CSV_HEADERS = ["No.", "Letter", "Group ID", "Name", "Class", "Members", "Description"];

const selectTriggerClass =
  "inline-flex h-9 w-full items-center justify-between gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring";

const inputClass =
  "h-9 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function GroupTable() {
  const { groups: remoteGroups, isLoading, isError, mutate } = useGroups();
  const { students } = useStudents();
  const [groups, setGroups] = useState<ActivityGroup[]>(remoteGroups);
  const [actionError, setActionError] = useState("");
  const loadError = !isLoading && isError
    ? (isError instanceof Error && isError.message
      ? isError.message
      : "Groups could not be loaded from the server.")
    : "";
  const tableError = loadError || actionError;

  useEffect(() => {
    if (isLoading) return;
    const frame = requestAnimationFrame(() => {
      setGroups(remoteGroups);
      if (!isError) setActionError("");
    });
    return () => cancelAnimationFrame(frame);
  }, [isLoading, remoteGroups, isError]);

  async function persistGroups(next: ActivityGroup[]) {
    const response = await saveGroups(next);
    await mutate(response, { revalidate: false });
    setGroups(response.groups);
    setActionError("");
  }

  const [classFilter, setClassFilter] = useState<ClassFilter>("All");
  const [query, setQuery] = useState("");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedDrawerGroup, setSelectedDrawerGroup] = useState<ActivityGroup | null>(null);
  const [isDrawerEditing, setIsDrawerEditing] = useState(false);

  const [draftNumber, setDraftNumber] = useState("");
  const [draftLetter, setDraftLetter] = useState("A");
  const [draftName, setDraftName] = useState("");
  const [draftClass, setDraftClass] = useState("M.1");
  const [draftDescription, setDraftDescription] = useState("");
  const [draftStudentIds, setDraftStudentIds] = useState<string[]>([]);
  const [classMode, setClassMode] = useState<"select" | "new">("select");
  const [newClassName, setNewClassName] = useState("");
  const [customClasses, setCustomClasses] = useState<string[]>([]);
  const [studentSearch, setStudentSearch] = useState("");

  const [importStatus, setImportStatus] = useState("");
  const [sortKey, setSortKey] = useState<"id" | "name" | "className" | "members" | "description" | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  function toggleSort(key: "id" | "name" | "className" | "members" | "description") {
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

  const classList = useMemo(() => {
    const fromStudents = students.map((s) => s.className);
    const fromGroups = groups.map((g) => g.className);
    return Array.from(new Set(["M.1", "M.2", ...fromStudents, ...fromGroups, ...customClasses])).sort();
  }, [students, groups, customClasses]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;

    return students.filter(({ name, studentId, number, className }) =>
      [name, studentId, number, className].some((value) => value.toLowerCase().includes(q)),
    );
  }, [students, studentSearch]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = groups.filter((g) => {
      const matchClass = classFilter === "All" || g.className === classFilter;
      const members = resolveGroupMembers(g, students);
      const memberDetails = members.map(({ name, className }) => `${name} ${className}`).join(" ").toLowerCase();
      const matchQuery =
        !q ||
        g.id.toLowerCase().includes(q) ||
        g.name.toLowerCase().includes(q) ||
        g.className.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        memberDetails.includes(q);
      return matchClass && matchQuery;
    });

    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "members") {
        const aCount = resolveGroupMembers(a, students).length;
        const bCount = resolveGroupMembers(b, students).length;
        cmp = aCount - bCount;
      } else if (sortKey === "className") {
        cmp = getMemberClasses(resolveGroupMembers(a, students)).join(", ").localeCompare(
          getMemberClasses(resolveGroupMembers(b, students)).join(", "), undefined, { numeric: true },
        );
      } else {
        cmp = String(a[sortKey]).localeCompare(String(b[sortKey]), undefined, {
          numeric: true,
          sensitivity: "base",
        });
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [groups, classFilter, query, students, sortKey, sortDirection]);

  function getGroupMembers(group: ActivityGroup): Student[] {
    return resolveGroupMembers(group, students);
  }

  const nextNumber = String(
    Math.max(0, ...groups.map((g) => parseInt(g.number, 10) || 0)) + 1,
  );

  function openViewDrawer(group: ActivityGroup) {
    setSelectedDrawerGroup(group);
    setIsDrawerEditing(false);
    setDraftNumber(group.number);
    setDraftLetter(group.letter);
    setDraftName(group.name);
    setDraftClass(group.className);
    setDraftDescription(group.description);
    setDraftStudentIds(group.studentIds ?? []);
    setClassMode("select");
    setNewClassName("");
    setStudentSearch("");
    setDrawerOpen(true);
  }

  function openEditDrawer(group: ActivityGroup) {
    setSelectedDrawerGroup(group);
    setIsDrawerEditing(true);
    setDraftNumber(group.number);
    setDraftLetter(group.letter);
    setDraftName(group.name);
    setDraftClass(group.className);
    setDraftDescription(group.description);
    setDraftStudentIds(group.studentIds ?? []);
    setClassMode("select");
    setNewClassName("");
    setStudentSearch("");
    setDrawerOpen(true);
  }

  function openAddDrawer() {
    setSelectedDrawerGroup(null);
    setIsDrawerEditing(true);
    setDraftNumber(nextNumber);
    setDraftLetter("A");
    setDraftName("");
    setDraftClass(classFilter !== "All" ? classFilter : "M.1");
    setDraftDescription("");
    setDraftStudentIds([]);
    setClassMode("select");
    setNewClassName("");
    setStudentSearch("");
    setDrawerOpen(true);
  }

  async function handleSaveFromDrawer(event: FormEvent) {
    event.preventDefault();
    const finalClass = (classMode === "new" ? newClassName.trim() : draftClass.trim()) || "M.1";
    if (!draftNumber.trim() || !draftLetter.trim() || !draftName.trim() || !finalClass) return;

    if (classMode === "new" && !classList.includes(finalClass)) {
      setCustomClasses((prev) => [...prev, finalClass]);
    }

    const id = makeGroupId(draftNumber, draftLetter);
    const updated: ActivityGroup = {
      id,
      number: draftNumber.trim(),
      letter: draftLetter.trim().toUpperCase(),
      name: draftName.trim(),
      className: finalClass,
      description: draftDescription.trim(),
      studentIds: draftStudentIds,
    };

    try {
      if (selectedDrawerGroup) {
        const next = groups.map((g) => (g.id === selectedDrawerGroup.id ? updated : g));
        await persistGroups(next);
        setSelectedDrawerGroup(updated);
        setIsDrawerEditing(false);
      } else {
        await persistGroups([...groups, updated]);
        setSelectedDrawerGroup(updated);
        setIsDrawerEditing(false);
      }
    } catch {
      setActionError("Could not save group. Try again.");
    }
  }

  async function deleteGroup(group: ActivityGroup) {
    try {
      await persistGroups(groups.filter((g) => g.id !== group.id));
    } catch {
      setActionError("Could not delete group. Try again.");
      return;
    }
    if (selectedDrawerGroup && selectedDrawerGroup.id === group.id) {
      setDrawerOpen(false);
    }
  }

  function handleExport() {
    exportTableCsv("groups.csv", [
      CSV_HEADERS,
      ...visible.map((g) => {
        const members = getGroupMembers(g);
        const memberNames = members.map((m) => m.name).join("; ");
        return [g.number, g.letter, g.id, g.name, g.className, memberNames, g.description];
      }),
    ]);
  }

  async function handleImport(file: File) {
    const records = await readTableCsv(file, CSV_HEADERS);
    const ids = new Set(groups.map((g) => g.id));
    const imported = records
      .filter((r) => r[0].trim() && r[1].trim() && r[3].trim())
      .filter((r) => {
        const id = makeGroupId(r[0], r[1]);
        if (ids.has(id)) return false;
        ids.add(id);
        return true;
      })
      .map(([number, letter, , name, className, , description]) => ({
        id: makeGroupId(number, letter),
        number: number.trim(),
        letter: letter.trim().toUpperCase(),
        name: name.trim(),
        className: className.trim() || "M.1",
        description: description?.trim() ?? "",
        studentIds: [],
      }));
    try {
      await persistGroups([...groups, ...imported]);
      setImportStatus(`${imported.length} groups imported.`);
    } catch {
      setImportStatus("Could not import groups.");
      setActionError("Could not import groups. Try again.");
    }
  }

  const { pagedRows, pagination } = useDashboardPagination(visible, [query, classFilter, sortKey, sortDirection]);

  return (
    <DashboardTable pagination={pagination}
      title="Activity Groups"
      toolbar={
        <DashboardTableToolbar
          noun="group"
          plural="groups"
          query={query}
          onQueryChange={setQuery}
          filter={classFilter}
          onFilterChange={(v) => setClassFilter(v as ClassFilter)}
          filterOptions={CLASS_OPTIONS.map((v) => ({ value: v, label: v === "All" ? "All classes" : v }))}
          onAdd={openAddDrawer}
          onExport={handleExport}
          onImport={handleImport}
        />
      }
      footer={
        <DashboardTableFooter
          count={visible.length}
          label={visible.length === 1 ? "group" : "groups"}
          suffix={classFilter !== "All" || query.trim() ? "filtered" : undefined}
        />
      }
    >
      <table className="w-full min-w-[48rem] border-collapse text-left text-sm">
        <thead className="text-xs font-medium text-gray-1100">
          <tr className="border-b border-[var(--color-border)]">
            <DashboardSortHeader label="Group ID" sortKey="id" currentSortKey={sortKey} direction={sortDirection} onSort={toggleSort} className="w-[5rem]" />
            <DashboardSortHeader label="Name" align="center" sortKey="name" currentSortKey={sortKey} direction={sortDirection} onSort={toggleSort} />
            <DashboardSortHeader label="Member classes" sortKey="className" currentSortKey={sortKey} direction={sortDirection} onSort={toggleSort} />
            <DashboardSortHeader label="Members" sortKey="members" currentSortKey={sortKey} direction={sortDirection} onSort={toggleSort} />
            <DashboardSortHeader label="Description" sortKey="description" currentSortKey={sortKey} direction={sortDirection} onSort={toggleSort} />
            <th scope="col" className="px-4 py-2.5 text-right font-medium sm:px-5">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)] text-gray-1200">
          {pagedRows.map((group) => {
            const members = getGroupMembers(group);

            return (
              <tr
                key={group.id}
                onClick={() => openViewDrawer(group)}
                className="transition-colors duration-150 hover:bg-[var(--color-surface-muted)] cursor-pointer"
              >
                <td className="px-4 py-3.5 sm:px-5">
                  <span className={cn(badgeStyles.badge, "inline-flex h-7 min-w-[2rem] items-center justify-center px-2 font-mono text-xs font-medium tabular-nums text-gray-1200")}>
                    {group.id}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-center font-medium sm:px-5">{group.name}</td>
                <td className="px-4 py-3.5 sm:px-5"><GroupMemberClasses members={members} /></td>
                <td className="whitespace-nowrap px-4 py-3.5 sm:px-5">
                  <GroupMemberAvatars groupId={group.id} members={members} onOpen={() => openViewDrawer(group)} />
                </td>
                <td className="px-4 py-3.5 text-gray-1100 sm:px-5">
                  <span className="line-clamp-1">{group.description || <span className="text-gray-900 italic">—</span>}</span>
                </td>
                <td
                  className="whitespace-nowrap px-4 py-2.5 text-right sm:px-5"
                  onClick={(e: MouseEvent) => e.stopPropagation()}
                >
                  <Menu.Root>
                    <Menu.Trigger
                      aria-label={`Actions for group ${group.id}`}
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-gray-1100 transition-[background-color,color,scale] duration-150 ease-out hover:bg-gray-200 hover:text-gray-1200 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <MoreHorizontal className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    </Menu.Trigger>
                    <Menu.Portal>
                      <Menu.Positioner side="bottom" align="end" sideOffset={4} collisionPadding={8} className="z-50">
                        <Menu.Popup className="min-w-36 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1 text-gray-1200 shadow-[var(--shadow-md)] outline-none">
                          <Menu.Item
                            onClick={() => openViewDrawer(group)}
                            className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm text-gray-1200 outline-none data-highlighted:bg-gray-200"
                          >
                            <Pencil className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>View & edit</span>
                          </Menu.Item>
                          <Menu.Item
                            onClick={() => openEditDrawer(group)}
                            className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm text-gray-1200 outline-none data-highlighted:bg-gray-200"
                          >
                            <Pencil className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>Edit group</span>
                          </Menu.Item>
                          <div role="separator" className="my-1 border-t border-[var(--color-border)]" />
                          <Menu.Item
                            onClick={() => deleteGroup(group)}
                            className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm text-red-600 outline-none data-highlighted:bg-red-50 data-highlighted:text-red-700"
                          >
                            <Trash2 className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                            <span>Delete</span>
                          </Menu.Item>
                        </Menu.Popup>
                      </Menu.Positioner>
                    </Menu.Portal>
                  </Menu.Root>
                </td>
              </tr>
            );
          })}
          {visible.length === 0 && (
            <tr>
              <td colSpan={6} className="px-5 py-10 text-center text-sm text-gray-1100">
                No groups match this filter.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {tableError ? (
        <p role="alert" className="px-4 py-2 text-sm text-[var(--color-danger)]">{tableError}</p>
      ) : null}
      <p className={importStatus ? "px-4 py-2 text-sm text-gray-1100" : "sr-only"} role="status" aria-live="polite">{importStatus}</p>

      <ResponsiveDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onCloseComplete={() => {
          setSelectedDrawerGroup(null);
          setIsDrawerEditing(false);
        }}
        desktopWidth="max-w-md"
      >
        {isDrawerEditing ? (
          <form onSubmit={handleSaveFromDrawer} className="flex h-full flex-col">
            <div className="flex shrink-0 items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={cn(badgeStyles.badge, "inline-flex h-7 min-w-[2.25rem] items-center justify-center px-2 font-mono text-xs font-semibold tabular-nums text-gray-1200")}>
                  {draftNumber && draftLetter ? `${draftNumber}${draftLetter.toUpperCase()}` : "—"}
                </span>
                <ResponsiveDrawerTitle className="truncate text-base font-semibold text-gray-1200">
                  {selectedDrawerGroup ? `Edit ${selectedDrawerGroup.id}` : "Create Group"}
                </ResponsiveDrawerTitle>
              </div>
              <ResponsiveDrawerClose
                aria-label="Close drawer"
                className="grid size-8 shrink-0 place-items-center rounded-md text-gray-1100 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-4" aria-hidden="true" />
              </ResponsiveDrawerClose>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 overscroll-contain" data-vaul-no-drag>
                      <div className="grid grid-cols-2 gap-3">
                        <label className="grid gap-1 text-sm font-medium text-gray-1100">
                          Number
                          <Input
                            type="number"
                            min={1}
                            required
                            value={draftNumber}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setDraftNumber(e.target.value)}
                            placeholder="e.g. 1"
                            className={inputClass}
                          />
                        </label>
                        <label className="grid gap-1 text-sm font-medium text-gray-1100">
                          Letter
                          <Input
                            maxLength={2}
                            required
                            value={draftLetter}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setDraftLetter(e.target.value.toUpperCase())}
                            placeholder="e.g. A"
                            className={inputClass}
                          />
                        </label>
                      </div>

                      <label className="grid gap-1 text-sm font-medium text-gray-1100">
                        Group Name
                        <Input
                          required
                          value={draftName}
                          onChange={(e: ChangeEvent<HTMLInputElement>) => setDraftName(e.target.value)}
                          placeholder="e.g. Alpha Team"
                          className={inputClass}
                        />
                      </label>

                      <div className="grid gap-1 text-sm font-medium text-gray-1100">
                        <span>Group class</span>
                        {classMode === "new" ? (
                          <div className="flex gap-2">
                            <Input
                              required
                              autoFocus
                              value={newClassName}
                              onChange={(e: ChangeEvent<HTMLInputElement>) => setNewClassName(e.target.value)}
                              placeholder="New class name (e.g. M.3)"
                              className={inputClass}
                            />
                            <Button
                              type="button"
                              onClick={() => setClassMode("select")}
                              className="h-9 shrink-0 rounded-md border border-[var(--color-border)] px-3 text-xs text-gray-1100 hover:bg-gray-200"
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <Select.Root
                            value={draftClass}
                            onValueChange={(v) => {
                              if (!v) return;
                              if (v === "__new__") {
                                setClassMode("new");
                                setNewClassName("");
                                return;
                              }
                              setDraftClass(v);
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
                                  {classList.map((c) => (
                                    <Select.Item
                                      key={c}
                                      value={c}
                                      className="flex min-h-8 cursor-pointer items-center justify-between rounded-md px-2.5 text-sm text-gray-1200 outline-none data-highlighted:bg-gray-200"
                                    >
                                      <Select.ItemText>{c}</Select.ItemText>
                                      <Select.ItemIndicator>
                                        <Check className="size-3.5 text-gray-1200" />
                                      </Select.ItemIndicator>
                                    </Select.Item>
                                  ))}
                                  <div role="separator" className="my-1 border-t border-[var(--color-border)]" />
                                  <Select.Item
                                    value="__new__"
                                    className="flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-sm text-blue-600 outline-none data-highlighted:bg-blue-50 data-highlighted:text-blue-700"
                                  >
                                    <Plus className="size-3.5" />
                                    <span>+ Add new class</span>
                                  </Select.Item>
                                </Select.Popup>
                              </Select.Positioner>
                            </Select.Portal>
                          </Select.Root>
                        )}
                      </div>

                      <label className="grid gap-1 text-sm font-medium text-gray-1100">
                        Description
                        <Input
                          value={draftDescription}
                          onChange={(e: ChangeEvent<HTMLInputElement>) => setDraftDescription(e.target.value)}
                          placeholder="e.g. Science project group"
                          className={inputClass}
                        />
                      </label>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-sm font-medium text-gray-1100">
                            Assign Students ({draftStudentIds.length} selected)
                          </h3>
                        </div>

                        {students.length > 4 && (
                          <Input
                            value={studentSearch}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setStudentSearch(e.target.value)}
                            aria-label="Search students"
                            placeholder="Search by name, ID, number, or class…"
                            className="h-8 mb-2 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-xs text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        )}

                        {filteredStudents.length === 0 ? (
                          <p className="rounded-lg border border-dashed border-[var(--color-border)] p-4 text-center text-xs text-gray-1100">
                            {students.length ? "No students match your search." : "No students available."}
                          </p>
                        ) : (
                          <div className="max-h-48 overflow-y-auto divide-y divide-[var(--color-border)] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
                            {filteredStudents.map((s) => {
                              const checked = draftStudentIds.includes(s.studentId);
                              return (
                                <label
                                  key={s.studentId}
                                  className="flex items-center gap-2.5 p-2.5 text-xs cursor-pointer hover:bg-[var(--color-surface-muted)] transition-colors"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setDraftStudentIds((prev) => [...prev, s.studentId]);
                                      } else {
                                        setDraftStudentIds((prev) => prev.filter((id) => id !== s.studentId));
                                      }
                                    }}
                                    className="size-3.5 rounded border-gray-300 text-gray-900 focus:ring-ring cursor-pointer"
                                  />
                                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-gray-200 font-mono text-[10px] tabular-nums text-gray-1100">
                                    {s.number}
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="block truncate font-medium text-gray-1200">{s.name}</span>
                                    <span className="block text-gray-1100">{s.className}</span>
                                  </span>
                                  <span className="shrink-0 font-mono text-gray-1100">{s.studentId}</span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between border-t border-[var(--color-border)] px-5 py-3.5 bg-[var(--color-surface)] pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))]">
                      <Button
                        type="button"
                        onClick={() => {
                          if (selectedDrawerGroup) {
                            setIsDrawerEditing(false); // return to view mode!
                          } else {
                            setDrawerOpen(false); // cancel add
                          }
                        }}
                        className="inline-flex h-9 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-sm font-medium text-gray-1200 hover:bg-gray-200"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        className="btn-elevated inline-flex h-9 items-center justify-center gap-1.5 px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Save className="size-3.5" />
                        <span>{selectedDrawerGroup ? "Save changes" : "Create group"}</span>
                      </Button>
                    </div>
                  </form>
                ) : (
                  selectedDrawerGroup && (() => {
                    const members = getGroupMembers(selectedDrawerGroup);
                    return (
                      <>
                        <div className="flex shrink-0 items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="inline-flex h-7 min-w-[2.25rem] items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2 font-mono text-xs font-semibold tabular-nums text-gray-1200">
                              {selectedDrawerGroup.id}
                            </span>
                            <ResponsiveDrawerTitle className="truncate text-base font-semibold text-gray-1200">
                              {selectedDrawerGroup.name}
                            </ResponsiveDrawerTitle>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              aria-label="Edit this group"
                              onClick={() => setIsDrawerEditing(true)}
                              className="grid size-8 place-items-center rounded-md text-gray-1100 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <ResponsiveDrawerClose
                              aria-label="Close drawer"
                              className="grid size-8 place-items-center rounded-md text-gray-1100 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <X className="size-4" aria-hidden="true" />
                            </ResponsiveDrawerClose>
                          </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-5 space-y-5 overscroll-contain" data-vaul-no-drag>
                          <div className="grid grid-cols-2 gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-3.5 text-xs">
                            <div>
                              <span className="mb-1 block text-gray-1100">Member classes</span>
                              <GroupMemberClasses members={members} />
                              <span className="mt-1 block text-gray-1100">Group class: {selectedDrawerGroup.className}</span>
                            </div>
                            <div>
                              <span className="text-gray-1100 block">Members</span>
                              <span className="font-medium text-gray-1200 text-sm tabular-nums">
                                {members.length} {members.length === 1 ? "student" : "students"}
                              </span>
                            </div>
                            {selectedDrawerGroup.description ? (
                              <div className="col-span-2 pt-2 border-t border-[var(--color-border)]">
                                <span className="text-gray-1100 block">Description</span>
                                <span className="text-gray-1200 text-sm mt-0.5 block">{selectedDrawerGroup.description}</span>
                              </div>
                            ) : null}
                          </div>

                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="text-sm font-semibold text-gray-1200">
                                Assigned Students ({members.length})
                              </h3>
                            </div>

                            {members.length === 0 ? (
                              <div className="rounded-lg border border-dashed border-[var(--color-border)] p-6 text-center text-sm text-gray-1100">
                                <p>No students assigned to this group yet.</p>
                                <Button
                                  type="button"
                                  onClick={() => setIsDrawerEditing(true)}
                                  className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs text-gray-1200 hover:bg-gray-200"
                                >
                                  <Pencil className="size-3" />
                                  <span>Assign students</span>
                                </Button>
                              </div>
                            ) : (
                              <div className="divide-y divide-[var(--color-border)] rounded-lg border border-[var(--color-border)] overflow-hidden bg-[var(--color-surface)]">
                                {members.map((student, idx) => (
                                  <div
                                    key={student.studentId}
                                    className="flex items-center justify-between p-3 text-sm hover:bg-[var(--color-surface-muted)] transition-colors"
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gray-200 font-mono text-xs tabular-nums text-gray-1100">
                                        {student.number || idx + 1}
                                      </span>
                                      <div className="min-w-0">
                                        <p className="font-medium text-gray-1200 truncate">{student.name}</p>
                                        <p className="text-xs text-gray-1100 font-mono">{student.studentId}</p>
                                      </div>
                                    </div>
                                    <span className="shrink-0 text-xs text-gray-1100 tabular-nums">
                                      {student.className} · {student.group}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center justify-between border-t border-[var(--color-border)] px-5 py-3.5 bg-[var(--color-surface)] pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))]">
                          <Button
                            type="button"
                            onClick={() => setIsDrawerEditing(true)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm font-medium text-gray-1200 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Pencil className="size-3.5" />
                            <span>Edit group</span>
                          </Button>
                          <Button
                            type="button"
                            onClick={() => setDrawerOpen(false)}
                            className="h-9 rounded-md bg-gray-1200 px-4 text-sm text-[var(--color-surface)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Close
                          </Button>
                        </div>
                      </>
                    );
                  })()
                )}
      </ResponsiveDrawer>
    </DashboardTable>
  );
}
