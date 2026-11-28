"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ChevronDown, MoreHorizontal, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import { Menu } from "@base-ui/react/menu";
import { Select } from "@base-ui/react/select";
import { DashboardSortHeader, DashboardTable, useDashboardPagination, DashboardTableFooter, type SortDirection } from "./DashboardTable";
import { DashboardTableToolbar } from "./DashboardTableToolbar";
import { exportTableCsv } from "@/lib/table-csv";

import { studentColumns as columns } from "@/lib/student-import";
import { SaveButton, saveFeedbackCycle, type SaveButtonState } from "./SaveButton";
import { StudentImportDrawer } from "./StudentImportDrawer";
import { type Student } from "@/lib/demo/seed";
import { saveStudents, useStudents } from "@/lib/hooks/useStudents";

type SortKey = keyof Student;
type ClassFilter = "All" | Student["className"];

import { useCurrentUser } from "@/lib/hooks/useCurrentUser";

const classFilters: ClassFilter[] = ["All", "M.1", "M.2"];
export function StudentTable({ canImport: propCanImport }: { canImport?: boolean } = {}) {
  const { isAdmin } = useCurrentUser();
  const canImport = propCanImport ?? isAdmin;
  const { students: remoteStudents, isLoading, isError, mutate } = useStudents();
  const [students, setStudents] = useState(remoteStudents);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [classFilter, setClassFilter] = useState<ClassFilter>("All");
  const [query, setQuery] = useState("");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [importStatus, setImportStatus] = useState("");
  const [actionError, setActionError] = useState("");
  const [formError, setFormError] = useState("");
  const [saveState, setSaveState] = useState<SaveButtonState>("idle");
  const saveInFlight = useRef(false);
  const busy = saveState !== "idle";
  const [importOpen, setImportOpen] = useState(false);
  const loadError = !isLoading && isError
    ? (isError instanceof Error && isError.message
      ? isError.message
      : "Students could not be loaded from the server.")
    : "";
  const tableError = loadError || actionError;
  const [groupMode, setGroupMode] = useState<"select" | "new">("select");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [classMode, setClassMode] = useState<"select" | "new">("select");
  const [selectedClass, setSelectedClass] = useState("M.1");
  const [customClasses, setCustomClasses] = useState<string[]>([]);

  useEffect(() => {
    if (isLoading) return;
    const frame = requestAnimationFrame(() => {
      setStudents(remoteStudents);
      if (!isError) setActionError("");
    });
    return () => cancelAnimationFrame(frame);
  }, [isLoading, remoteStudents, isError]);

  async function persistStudents(next: Student[]) {
    const response = await saveStudents(next);
    await mutate(response, { revalidate: false });
    setStudents(response.students);
    setActionError("");
    setFormError("");
  }

  const classList = useMemo(() => {
    const fromStudents = students.map((s) => s.className);
    return Array.from(new Set(["M.1", "M.2", ...fromStudents, ...customClasses])).sort();
  }, [students, customClasses]);

  const groupOptions = useMemo(
    () => [...new Set(students.map((s) => s.group))].sort(),
    [students],
  );

  function openAddDialog() {
    setClassMode("select");
    setSelectedClass(classList[0] ?? "M.1");
    setGroupMode(groupOptions.length > 0 ? "select" : "new");
    setSelectedGroup(groupOptions[0] ?? "");
    setEditingStudent(null);
    setFormError("");
    setAddDialogOpen(true);
  }

  function openEditDialog(student: Student) {
    setClassMode("select");
    setSelectedClass(student.className);
    setGroupMode("select");
    setSelectedGroup(student.group);
    setFormError("");
    setEditingStudent(student);
  }

  function closeDialog() {
    setAddDialogOpen(false);
    setEditingStudent(null);
    setFormError("");
    setGroupMode("select");
    setClassMode("select");
  }

  const visibleStudents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = students.filter((student) => {
      const matchesClass = classFilter === "All" || student.className === classFilter;
      const matchesQuery =
        !normalizedQuery ||
        student.className.toLowerCase().includes(normalizedQuery) ||
        student.number.includes(normalizedQuery) ||
        student.studentId.toLowerCase().includes(normalizedQuery) ||
        student.name.toLowerCase().includes(normalizedQuery) ||
        student.group.toLowerCase().includes(normalizedQuery);
      return matchesClass && matchesQuery;
    });

    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const comparison = a[sortKey].localeCompare(b[sortKey], undefined, {
        numeric: true,
        sensitivity: "base",
      });
      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [classFilter, query, sortDirection, sortKey, students]);

  const filterActive = classFilter !== "All";
  const searchActive = query.trim().length > 0;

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

  async function saveStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saveInFlight.current) return;
    const formData = new FormData(event.currentTarget);
    const student = {
      className: String(formData.get("className") ?? editingStudent?.className ?? "M.1"),
      number: String(formData.get("number") ?? editingStudent?.number ?? "").trim(),
      studentId: String(formData.get("studentId") ?? editingStudent?.studentId ?? "").trim(),
      name: String(formData.get("name") ?? "").trim(),
      group: String(formData.get("group") ?? "").trim(),
    };
    if (!student.name || !student.group || !student.number || !student.studentId) return;

    saveInFlight.current = true;
    setSaveState("saving");
    setFormError("");
    const feedbackComplete = saveFeedbackCycle();
    try {
      const next = editingStudent
        ? students.map((item) => item.studentId === editingStudent.studentId ? student : item)
        : [...students, student];
      await persistStudents(next);
      if (student.className && !classList.includes(student.className)) {
        setCustomClasses((prev) => [...prev, student.className]);
      }
      await feedbackComplete;
      setSaveState("saved");
      await saveFeedbackCycle();
      closeDialog();
    } catch {
      await feedbackComplete;
      setFormError("Could not save student. Try again.");
    } finally {
      saveInFlight.current = false;
      setSaveState("idle");
    }
  }

  async function deleteStudent(student: Student) {
    try {
      await persistStudents(students.filter((item) => item.studentId !== student.studentId));
    } catch {
      setActionError("Could not delete student. Try again.");
    }
  }

  function exportStudents() {
    exportTableCsv("students.csv", [columns.map(({ label }) => label), ...visibleStudents.map((student) => columns.map(({ key }) => student[key]))]);
  }

  const { pagedRows, pagination } = useDashboardPagination(visibleStudents, [query, classFilter, sortKey, sortDirection]);

  return (
    <DashboardTable pagination={pagination}
      title="Students"
      showTitleDivider={false}
      toolbar={<DashboardTableToolbar noun="student" plural="students" query={query} onQueryChange={setQuery}
        filter={classFilter} onFilterChange={setClassFilter}
        filterOptions={classFilters.map((value) => ({ value, label: value === "All" ? "All classes" : value }))}
        onAdd={() => openAddDialog()} onExport={exportStudents} onOpenImport={canImport ? () => { setImportStatus(""); setImportOpen(true); } : undefined} />}
      footer={
        <DashboardTableFooter
          count={visibleStudents.length}
          label={visibleStudents.length === 1 ? "student" : "students"}
          suffix={filterActive || searchActive ? "filtered" : undefined}
        />
      }
    >
      <table className="w-full min-w-[48rem] border-collapse text-left text-sm">
        <thead className="text-xs font-medium text-gray-1100">
          <tr className="border-b border-[var(--color-border)]">
            {columns.map((column) => (
              <DashboardSortHeader
                key={column.key}
                label={column.label}
                sortKey={column.key}
                currentSortKey={sortKey}
                direction={sortDirection}
                onSort={toggleSort}
              />
            ))}
            <th scope="col" className="px-4 py-2.5 text-right font-medium sm:px-5">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)] text-gray-1200">
          {pagedRows.map((student) => (
            <tr key={student.studentId} className="transition-colors duration-150 hover:bg-[var(--color-surface-muted)]">
              <td className="whitespace-nowrap px-4 py-3.5 tabular-nums sm:px-5">{student.className}</td>
              <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-gray-1100 sm:px-5">{student.number}</td>
              <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs sm:px-5">{student.studentId}</td>
              <td className="whitespace-nowrap px-4 py-3.5 font-medium sm:px-5">{student.name}</td>
              <td className="whitespace-nowrap px-4 py-3.5 text-gray-1100 sm:px-5">{student.group}</td>
              <td className="whitespace-nowrap px-4 py-2.5 text-right sm:px-5">
                <Menu.Root>
                  <Menu.Trigger
                    aria-label={`Actions for ${student.name}`}
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-gray-1100 transition-[background-color,color,scale] duration-150 ease-out hover:bg-gray-200 hover:text-gray-1200 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MoreHorizontal className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  </Menu.Trigger>
                  <Menu.Portal>
                    <Menu.Positioner side="bottom" align="end" sideOffset={4} collisionPadding={8} className="z-50">
                      <Menu.Popup className="min-w-32 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1 text-gray-1200 shadow-[var(--shadow-md)] outline-none">
                        <Menu.Item
                          onClick={() => openEditDialog(student)}
                          className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm text-gray-1200 outline-none data-highlighted:bg-gray-200"
                        >
                          <Pencil className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>Edit</span>
                        </Menu.Item>
                        <div role="separator" className="my-1 border-t border-[var(--color-border)]" />
                        <Menu.Item
                          onClick={() => deleteStudent(student)}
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
          ))}
          {visibleStudents.length === 0 ? (
            <tr>
              <td colSpan={columns.length + 1} className="px-5 py-10 text-center text-sm text-gray-1100">
                No students match this filter.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
      {tableError ? (
        <p role="alert" className="px-4 py-2 text-sm text-[var(--color-danger)]">{tableError}</p>
      ) : null}
      <p className={importStatus ? "px-4 py-2 text-sm text-gray-1100" : "sr-only"} role="status">{importStatus}</p>
      {canImport && <StudentImportDrawer
        open={importOpen}
        onOpenChange={setImportOpen}
        students={students}
        onImported={(count, skipped) => {
          const summary = `${count} student${count === 1 ? "" : "s"} imported.${skipped ? ` ${skipped} duplicate IDs skipped.` : ""}`;
          setImportStatus(summary);
          void mutate().catch((error: unknown) => {
            console.error("Could not refresh students after import", error);
            setImportStatus(`${summary} The list could not be refreshed. Open the Student page again from the menu.`);
          });
        }}
      />}
      {addDialogOpen || editingStudent ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4" onMouseDown={(event) => {
          if (!busy && event.target === event.currentTarget) {
            closeDialog();
          }
        }}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-form-title"
            className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1 shadow-[var(--shadow-xl)] outline-none"
          >
            <div className="flex items-center justify-between px-3 pt-2 pb-2.5">
              <div>
                <h2 id="student-form-title" className="text-base font-semibold text-gray-1200">
                  {editingStudent ? "Edit student" : "Add student"}
                </h2>
                <p className="text-xs text-gray-1100 mt-0.5">
                  Enter student identity, classroom, and assigned group.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                disabled={busy}
                onClick={closeDialog}
                className="inline-flex size-7 items-center justify-center rounded-md text-gray-1100 hover:bg-gray-300/60 hover:text-gray-1200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 shadow-xs">
              <form onSubmit={saveStudent} className="grid gap-3">
              <label className="grid gap-1 text-sm text-gray-1100">
                Name
                <Input name="name" required autoFocus defaultValue={editingStudent?.name} className="h-9 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1 text-sm text-gray-1100">
                  <span>Class</span>
                  {classMode === "new" ? (
                    <div className="flex gap-1.5">
                      <Input
                        name="className"
                        required
                        autoFocus
                        placeholder="e.g. M.3"
                        className="h-9 flex-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                      <Button
                        type="button"
                        aria-label="Cancel new class"
                        onClick={() => {
                          setClassMode("select");
                          setSelectedClass(classList[0] ?? "M.1");
                        }}
                        className="inline-flex h-9 items-center gap-1 rounded-md border border-[var(--color-border)] px-2.5 text-xs text-gray-1100 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <X className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <input type="hidden" name="className" value={selectedClass} />
                      <Select.Root
                        value={selectedClass}
                        onValueChange={(v) => {
                          if (!v || v === "__new_class__") {
                            setClassMode("new");
                            return;
                          }
                          setSelectedClass(v);
                        }}
                      >
                        <Select.Trigger aria-label="Class" className="inline-flex h-9 items-center justify-between gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                          <Select.Value placeholder="Select class…" />
                          <Select.Icon><ChevronDown className="size-3.5 text-gray-1100" strokeWidth={1.75} aria-hidden="true" /></Select.Icon>
                        </Select.Trigger>
                        <Select.Portal>
                          <Select.Positioner sideOffset={4} className="z-50 outline-none">
                            <Select.Popup className="min-w-[var(--anchor-width)] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1 text-gray-1200 shadow-[var(--shadow-md)] outline-none">
                              <Select.List>
                                {classList.map((className) => (
                                  <Select.Item key={className} value={className} className="flex min-h-8 cursor-pointer items-center rounded-md px-2.5 text-sm outline-none data-highlighted:bg-gray-200 data-selected:font-medium">
                                    <Select.ItemText>{className}</Select.ItemText>
                                  </Select.Item>
                                ))}
                                <div role="separator" className="my-1 border-t border-[var(--color-border)]" />
                                <Select.Item value="__new_class__" className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm text-gray-1100 outline-none data-highlighted:bg-gray-200 data-highlighted:text-gray-1200">
                                  <Plus className="size-3.5 shrink-0" aria-hidden="true" />
                                  <Select.ItemText>Add new class</Select.ItemText>
                                </Select.Item>
                              </Select.List>
                            </Select.Popup>
                          </Select.Positioner>
                        </Select.Portal>
                      </Select.Root>
                    </>
                  )}
                </div>
                <label className="grid gap-1 text-sm text-gray-1100">
                  No.
                  <Input name="number" required inputMode="numeric" defaultValue={editingStudent?.number ?? String(students.filter((student) => student.className === "M.1").length + 1).padStart(2, "0")} className="h-9 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                </label>
              </div>
              <label className="grid gap-1 text-sm text-gray-1100">
                Student ID
                <Input name="studentId" required defaultValue={editingStudent?.studentId ?? `ST-2026-${String(students.length + 1).padStart(3, "0")}`} className="h-9 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              </label>

              <div className="grid gap-1 text-sm text-gray-1100">
                <span>Group</span>
                {groupMode === "new" ? (
                  <div className="flex gap-1.5">
                    <Input
                      name="group"
                      required
                      autoFocus
                      placeholder="e.g. Group D"
                      className="h-9 flex-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <Button
                      type="button"
                      aria-label="Cancel new group"
                      onClick={() => { setGroupMode("select"); setSelectedGroup(groupOptions[0] ?? ""); }}
                      className="inline-flex h-9 items-center gap-1 rounded-md border border-[var(--color-border)] px-2.5 text-xs text-gray-1100 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                ) : (
                  <>
                    {/* Hidden input carries value when Select is used */}
                    <input type="hidden" name="group" value={selectedGroup} />
                    <Select.Root value={selectedGroup} onValueChange={(v) => {
                      if (!v || v === "__new__") { setGroupMode("new"); return; }
                      setSelectedGroup(v);
                    }}>
                      <Select.Trigger aria-label="Group" className="inline-flex h-9 items-center justify-between gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-gray-1200 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <Select.Value placeholder="Select group…" />
                        <Select.Icon><ChevronDown className="size-3.5 text-gray-1100" strokeWidth={1.75} aria-hidden="true" /></Select.Icon>
                      </Select.Trigger>
                      <Select.Portal>
                        <Select.Positioner sideOffset={4} className="z-50 outline-none">
                          <Select.Popup className="min-w-[var(--anchor-width)] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1 text-gray-1200 shadow-[var(--shadow-md)] outline-none">
                            <Select.List>
                              {groupOptions.map((g) => (
                                <Select.Item key={g} value={g} className="flex min-h-8 cursor-pointer items-center rounded-md px-2.5 text-sm outline-none data-highlighted:bg-gray-200 data-selected:font-medium">
                                  <Select.ItemText>{g}</Select.ItemText>
                                </Select.Item>
                              ))}
                              {groupOptions.length > 0 && (
                                <div role="separator" className="my-1 border-t border-[var(--color-border)]" />
                              )}
                              <Select.Item value="__new__" className="flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm text-gray-1100 outline-none data-highlighted:bg-gray-200 data-highlighted:text-gray-1200">
                                <Plus className="size-3.5 shrink-0" aria-hidden="true" />
                                <Select.ItemText>Add new group</Select.ItemText>
                              </Select.Item>
                            </Select.List>
                          </Select.Popup>
                        </Select.Positioner>
                      </Select.Portal>
                    </Select.Root>
                  </>
                )}
              </div>

                {formError ? (
                  <p role="alert" className="text-sm text-[var(--color-danger)]">{formError}</p>
                ) : null}
                <div className="mt-2 flex justify-end gap-2 pt-3 border-t border-[var(--color-border)]">
                  <Button type="button" disabled={busy} onClick={closeDialog} className="h-9 rounded-md border border-[var(--color-border)] px-3 text-sm text-gray-1200 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Cancel</Button>
                  <SaveButton variant="elevated" height="h-9" state={saveState} disabled={busy}
                    label={editingStudent ? "Save changes" : "Add student"}
                    busyLabel={editingStudent ? "Saving changes" : "Adding student"}
                    successLabel={editingStudent ? "Saved" : "Added"} />
                  <span role="status" className="sr-only">
                    {saveState === "saving" ? (editingStudent ? "Saving changes" : "Adding student") : saveState === "saved" ? (editingStudent ? "Student updated" : "Student added") : ""}
                  </span>
                </div>
              </form>
            </div>
          </section>
        </div>
      ) : null}
    </DashboardTable>
  );
}
