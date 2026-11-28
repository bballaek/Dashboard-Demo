"use client";

import { useMemo, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import { Dialog } from "@base-ui/react/dialog";
import { Select } from "@base-ui/react/select";
import { cn } from "@/lib/utils";
import { displayName, type PublicProfile } from "@/lib/user";
import { createUser, deleteUser, updateUser, useUsers } from "@/lib/hooks/useUsers";
import { DashboardSortHeader, DashboardTable, useDashboardPagination, DashboardTableFooter } from "./DashboardTable";
import { DashboardTableToolbar } from "./DashboardTableToolbar";

import {
  ResponsiveDrawer,
  ResponsiveDrawerClose,
  ResponsiveDrawerDescription,
  ResponsiveDrawerTitle,
} from "./ResponsiveDrawer";

type SortKey = "member" | "role" | "classes" | "status";
type SortDirection = "asc" | "desc";
type RoleFilter = "All" | "admin" | "teacher";

const roleRank = { admin: 0, teacher: 1 } as const;
const roleFilters: RoleFilter[] = ["All", "admin", "teacher"];
const roleLabel = { admin: "Admin", teacher: "Teacher" } as const;

function initialsFor(profile: PublicProfile) {
  const name = displayName(profile);
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function statusFor(profile: PublicProfile) {
  return profile.status;
}

export function MembersTable({ currentUserId }: { currentUserId: string }) {
  const { users, isLoading, isError, mutate } = useUsers();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<PublicProfile | null>(null);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("All");
  const [query, setQuery] = useState("");
  const [allClasses, setAllClasses] = useState<string[]>(["M.1", "M.2"]);
  const [draftEmail, setDraftEmail] = useState("");
  const [draftRole, setDraftRole] = useState<"admin" | "teacher">("teacher");
  const [draftClasses, setDraftClasses] = useState<string[]>([]);
  const [customClass, setCustomClass] = useState("");
  const [busy, setBusy] = useState(false);
  const activeMember = users.find((user) => user.id === editing?.id) ?? editing;

  const visibleMembers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = users.filter((user) => {
      const matchesRole = roleFilter === "All" || user.role === roleFilter;
      const label = displayName(user).toLowerCase();
      const matchesQuery =
        !normalizedQuery ||
        label.includes(normalizedQuery) ||
        user.email.toLowerCase().includes(normalizedQuery);
      return matchesRole && matchesQuery;
    });

    if (!sortKey) return filtered;

    return [...filtered].sort((a, b) => {
      const left =
        sortKey === "member"
          ? displayName(a)
          : sortKey === "role"
            ? roleRank[a.role]
            : sortKey === "classes"
              ? a.allowedClasses.join(",")
              : statusFor(a);
      const right =
        sortKey === "member"
          ? displayName(b)
          : sortKey === "role"
            ? roleRank[b.role]
            : sortKey === "classes"
              ? b.allowedClasses.join(",")
              : statusFor(b);

      const comparison =
        typeof left === "number" && typeof right === "number"
          ? left - right
          : String(left).localeCompare(String(right), undefined, { sensitivity: "base" });

      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [users, query, roleFilter, sortDirection, sortKey]);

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

  function openCreate() {
    setDraftEmail("");
    setDraftRole("teacher");
    setDraftClasses([]);
    setCustomClass("");
    setError("");
    setAdding(true);
  }

  function openEdit(user: PublicProfile) {
    setEditing(user);
    setDraftRole(user.role);
    setDraftClasses(user.allowedClasses);
    setAllClasses((current) => [...new Set([...current, ...user.allowedClasses])].sort());
    setCustomClass("");
    setError("");
  }

  function toggleClass(className: string) {
    setDraftClasses((current) =>
      current.includes(className) ? current.filter((item) => item !== className) : [...current, className],
    );
  }

  function addCustomClass() {
    const value = customClass.trim();
    if (!value) return;
    setAllClasses((current) => (current.includes(value) ? current : [...current, value].sort()));
    setDraftClasses((current) => (current.includes(value) ? current : [...current, value]));
    setCustomClass("");
  }

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const created = await createUser({
        email: draftEmail,
        role: draftRole,
        allowedClasses: draftRole === "admin" ? [] : draftClasses,
      });
      await mutate(
        (current) =>
          current
            ? { ...current, users: [...current.users, created] }
            : { success: true, users: [created] },
        { revalidate: false },
      );
      setAdding(false);
      setMessage(`เพิ่มผู้ใช้ ${created.email} แล้ว (ข้อมูลจำลอง)`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create user");
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdate(event: React.FormEvent) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError("");
    try {
      const updated = await updateUser(editing.id, {
        role: draftRole,
        allowedClasses: draftRole === "admin" ? [] : draftClasses,
      });
      await mutate(
        (current) =>
          current
            ? { ...current, users: current.users.map((user) => (user.id === updated.id ? updated : user)) }
            : { success: true, users: [updated] },
        { revalidate: false },
      );
      setEditing(null);
      setMessage(`อัปเดตสิทธิ์ของ ${updated.email} แล้ว`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update user");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(user: PublicProfile) {
    if (!window.confirm(`Delete ${user.email}?`)) return;
    setBusy(true);
    setError("");
    try {
      await deleteUser(user.id);
      await mutate(
        (current) =>
          current
            ? { ...current, users: current.users.filter((item) => item.id !== user.id) }
            : { success: true, users: [] },
        { revalidate: false },
      );
      setEditing(null);
      setMessage(`ลบ ${user.email} แล้ว`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete user");
    } finally {
      setBusy(false);
    }
  }

  const roleEditor = (
    <label className="grid gap-1 text-sm text-gray-1100">
      Role
      <Select.Root
        disabled={busy}
        value={draftRole}
        items={[
          { value: "teacher", label: roleLabel.teacher },
          { value: "admin", label: roleLabel.admin },
        ]}
        onValueChange={(value) => value && setDraftRole(value as "admin" | "teacher")}
      >
        <Select.Trigger className="inline-flex h-9 w-full items-center justify-between rounded-md border border-[var(--color-border)] px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Select.Value />
          <Select.Icon><ChevronDown className="size-3.5" /></Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner className="z-50">
            <Select.Popup className="min-w-[var(--anchor-width)] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1 shadow-custom">
              <Select.List>
                {(["teacher", "admin"] as const).map((role) => (
                  <Select.Item key={role} value={role} className="flex min-h-8 cursor-pointer items-center rounded-md px-2.5 text-sm data-highlighted:bg-gray-200">
                    <Select.ItemText>{roleLabel[role]}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </label>
  );

  const classEditor = (
    <div className="grid gap-2">
      <p className="text-sm text-gray-1100">Classes ที่ผู้ใช้เห็นข้อมูลนักเรียนได้</p>
      <div className="flex flex-wrap gap-2">
        {allClasses.map((className) => {
          const selected = draftClasses.includes(className);
          return (
            <button
              key={className}
              type="button"
              aria-pressed={selected}
              disabled={draftRole === "admin" || busy}
              onClick={() => toggleClass(className)}
              className={cn(
                "inline-flex h-8 items-center rounded-full border px-3 text-xs transition-colors",
                selected
                  ? "border-gray-1200 bg-gray-200 font-medium text-gray-1200"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-gray-1100",
              )}
            >
              {className}
            </button>
          );
        })}
      </div>
      {draftRole === "admin" ? (
        <p className="text-xs text-gray-1100">Admin เห็นทุก class โดยอัตโนมัติ</p>
      ) : (
        <div className="flex gap-2">
          <Input
            value={customClass}
            onValueChange={setCustomClass}
            aria-label="New class"
            placeholder="เพิ่ม class ใหม่ เช่น M.3"
            className="h-9 flex-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <Button type="button" onClick={addCustomClass} className="h-9 rounded-md border border-[var(--color-border)] px-3 text-sm hover:bg-gray-200">
            Add
          </Button>
        </div>
      )}
    </div>
  );

  const { pagedRows, pagination } = useDashboardPagination(visibleMembers, [query, roleFilter, sortKey, sortDirection]);

  return (
    <>
      <DashboardTable pagination={pagination}
        title="Members"
        toolbar={
          <DashboardTableToolbar
            noun="member"
            plural="members"
            query={query}
            onQueryChange={setQuery}
            filter={roleFilter}
            onFilterChange={(value) => setRoleFilter(value as RoleFilter)}
            filterOptions={roleFilters.map((value) => ({
              value,
              label: value === "All" ? "All roles" : roleLabel[value],
            }))}
            onAdd={openCreate}
          />
        }
        footer={
          <DashboardTableFooter
            count={visibleMembers.length}
            label={visibleMembers.length === 1 ? "member" : "members"}
            suffix={isLoading ? "loading" : undefined}
          />
        }
      >
        <div className="sticky top-0 z-10 hidden bg-[var(--color-surface)] grid-cols-[minmax(0,2fr)_minmax(4rem,1fr)_minmax(0,1fr)_minmax(7rem,1fr)] gap-4 border-b border-[var(--color-border)] px-5 py-3 text-xs font-medium text-gray-1100 sm:grid">
          {(
            [
              ["member", "Member"],
              ["role", "Role"],
              ["classes", "Classes"],
              ["status", "Status"],
            ] as const
          ).map(([key, label]) => (
            <DashboardSortHeader
              key={key}
              as="div"
              label={label}
              sortKey={key}
              currentSortKey={sortKey}
              direction={sortDirection}
              onSort={toggleSort}
            />
          ))}
        </div>

        {visibleMembers.length > 0 ? (
          <ul className="divide-y divide-[var(--color-border)]">
            {pagedRows.map((member) => (
              <li
                key={member.id}
                className="grid min-w-0 gap-3 px-4 py-4 sm:grid-cols-[minmax(0,2fr)_minmax(4rem,1fr)_minmax(0,1fr)_minmax(7rem,1fr)] sm:items-center sm:gap-4 sm:px-5"
              >
                <Button
                  type="button"
                  aria-haspopup="dialog"
                  disabled={busy}
                  onClick={() => openEdit(member)}
                  className="group flex min-w-0 items-center gap-3 rounded-md text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gray-200 text-xs font-medium text-gray-1100" aria-hidden="true">
                    {initialsFor(member)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-gray-1200 group-hover:underline">{displayName(member)}</span>
                    <span className="block truncate text-xs text-gray-1100">{member.email}</span>
                  </span>
                </Button>
                <span
                  className={cn(
                    "inline-flex h-7 w-fit items-center rounded-full border border-[var(--color-border)] px-2.5 text-xs",
                    member.role === "admin" ? "bg-gray-200 font-medium text-gray-1200" : "bg-[var(--color-surface)] text-gray-1100",
                  )}
                >
                  {roleLabel[member.role]}
                </span>
                <p className="text-xs text-gray-1100">
                  {member.role === "admin"
                    ? "All classes"
                    : member.allowedClasses.length
                      ? member.allowedClasses.join(", ")
                      : "—"}
                </p>
                <span className="inline-flex min-h-6 w-fit items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-xs text-gray-1100">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      statusFor(member) === "Active" ? "bg-[var(--color-success)]" : "bg-[var(--color-warning, #d97706)]",
                    )}
                    aria-hidden="true"
                  />
                  {statusFor(member)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-10 text-center text-sm text-gray-1100">
            {isLoading ? "Loading members…" : isError ? "Could not load members." : "No members yet. Create the first user."}
          </p>
        )}
      </DashboardTable>

      <p role="status" className="text-sm text-gray-1100">{message}</p>
      <p role="alert" className="text-sm text-[var(--color-danger)]">{adding || editing ? "" : error}</p>

      <Dialog.Root open={adding} onOpenChange={setAdding}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1 shadow-[var(--shadow-xl)] outline-none">
            <div className="flex items-center justify-between px-3 pt-2 pb-2.5">
              <div>
                <Dialog.Title className="text-base font-semibold text-gray-1200">Create user</Dialog.Title>
                <p className="mt-0.5 text-xs text-gray-1100">บัญชีจำลองสำหรับเดโม ไม่มีการส่งอีเมล</p>
              </div>
              <Dialog.Close aria-label="Close dialog" className="inline-flex size-7 items-center justify-center rounded-md text-gray-1100 hover:bg-gray-300/60">
                <X className="size-4" aria-hidden="true" />
              </Dialog.Close>
            </div>
            <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-xs sm:p-5">
              <form className="grid gap-3" onSubmit={(event) => void handleCreate(event)}>
                <label className="grid gap-1 text-sm text-gray-1100">
                  Email
                  <Input
                    type="email"
                    required
                    value={draftEmail}
                    onValueChange={setDraftEmail}
                    className="h-9 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                {roleEditor}
                {classEditor}
                {error && <p role="alert" className="text-sm text-[var(--color-danger)]">{error}</p>}
                <div className="flex justify-end gap-2 border-t border-[var(--color-border)] pt-3">
                  <Dialog.Close className="h-9 rounded-md border border-[var(--color-border)] px-3 text-sm hover:bg-gray-200">Cancel</Dialog.Close>
                  <Button type="submit" disabled={busy} className="btn-elevated h-9 px-4 text-sm font-medium">
                    {busy ? "Creating…" : "Create user"}
                  </Button>
                </div>
              </form>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>

      <ResponsiveDrawer
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open && !busy) {
            setEditing(null);
            setError("");
          }
        }}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--color-border)] px-5 py-4">
          <div className="min-w-0">
            <ResponsiveDrawerTitle className="text-base font-semibold text-gray-1200">
              {activeMember ? displayName(activeMember) : "Manage member"}
            </ResponsiveDrawerTitle>
            <ResponsiveDrawerDescription className="break-all text-sm text-gray-1100">
              {activeMember?.email}
            </ResponsiveDrawerDescription>
          </div>
          <ResponsiveDrawerClose
            type="button"
            disabled={busy}
            aria-label="Close member drawer"
            className="grid size-9 shrink-0 place-items-center rounded-md text-gray-1100 hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" aria-hidden="true" />
          </ResponsiveDrawerClose>
        </div>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <form className="grid gap-3" onSubmit={(event) => void handleUpdate(event)}>
            {roleEditor}
            {classEditor}
            <Button type="submit" disabled={busy} className="btn-elevated h-9 justify-self-start px-4 text-sm font-medium">
              Save changes
            </Button>
          </form>
          <section aria-label="Account actions" className="grid gap-3 border-t border-[var(--color-border)] pt-4">
            <div className="flex flex-wrap gap-2">
              {activeMember?.id !== currentUserId && (
                <Button type="button" disabled={busy || !activeMember} onClick={() => activeMember && void handleDelete(activeMember)} className="min-h-9 rounded-md border border-[var(--color-border)] px-3 text-sm text-[var(--color-danger)] hover:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  Delete member
                </Button>
              )}
            </div>
            {error && <p role="alert" className="text-sm text-[var(--color-danger)]">{error}</p>}
          </section>
        </div>
      </ResponsiveDrawer>
    </>
  );
}
