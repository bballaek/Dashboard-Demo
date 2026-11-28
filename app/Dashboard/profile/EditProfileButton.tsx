"use client";

import { useState, type FormEvent } from "react";
import { useSWRConfig } from "swr";
import { Button } from "@base-ui/react/button";
import { Dialog } from "@base-ui/react/dialog";
import { Input } from "@base-ui/react/input";
import { Pencil } from "lucide-react";
import { CURRENT_USER_KEY, useCurrentUser } from "@/lib/hooks/useCurrentUser";
import { updateUser, USERS_KEY } from "@/lib/hooks/useUsers";
import { MAX_PROFILE_NAME_LENGTH } from "@/lib/user";
import { cn } from "@/lib/utils";

const fieldClass = "min-h-10 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring";
const actionClass = "min-h-9 rounded-md border border-[var(--color-border)] px-3 text-sm hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-ring";

export function EditProfileButton({ firstName, lastName }: { firstName: string; lastName: string }) {
  const { mutate } = useSWRConfig();
  const { profile } = useCurrentUser();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [names, setNames] = useState({ firstName, lastName });

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const updates = {
      firstName: String(form.get("firstName") ?? "").trim(),
      lastName: String(form.get("lastName") ?? "").trim(),
    };
    setBusy(true);
    setError("");
    try {
      if (!profile) throw new Error("Could not save your profile.");
      await updateUser(profile.id, updates);
      setNames(updates);
      setOpen(false);
      await Promise.all([mutate(CURRENT_USER_KEY), mutate(USERS_KEY)]);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={(nextOpen) => {
      if (busy) return;
      setError("");
      setOpen(nextOpen);
    }}>
      <Dialog.Trigger className={cn(actionClass, "inline-flex items-center gap-2 bg-[var(--color-surface)]")}>
        <Pencil className="size-3.5" aria-hidden="true" /> Edit
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 grid max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto overscroll-contain rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-gray-1200 shadow-[var(--shadow-lg)]">
          <Dialog.Title className="text-base font-semibold">Edit personal details</Dialog.Title>
          <form onSubmit={(event) => void save(event)} className="grid gap-4">
            <label className="grid gap-1 text-sm">First name
              <Input className={fieldClass} name="firstName" autoComplete="given-name" defaultValue={names.firstName} required maxLength={MAX_PROFILE_NAME_LENGTH} disabled={busy} />
            </label>
            <label className="grid gap-1 text-sm">Last name
              <Input className={fieldClass} name="lastName" autoComplete="family-name" defaultValue={names.lastName} required maxLength={MAX_PROFILE_NAME_LENGTH} disabled={busy} />
            </label>
            {error && <p role="alert" className="text-sm text-[var(--color-danger)]">{error}</p>}
            <div className="flex flex-wrap justify-end gap-2">
              <Dialog.Close disabled={busy} className={actionClass}>Cancel</Dialog.Close>
              <Button type="submit" disabled={busy} className="btn-elevated min-h-9 px-4 text-sm font-medium">{busy ? "Saving…" : "Save changes"}</Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
