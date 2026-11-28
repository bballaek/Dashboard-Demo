"use client";

import useSWR from "swr";
import { demoSaveUsers, demoUsers } from "@/lib/demo/store";
import type { PublicProfile, UserRole } from "@/lib/user";
import { swrDefaults } from "./fetcher";

export const USERS_KEY = "demo:users";

export function useUsers() {
  const { data, error, isLoading, mutate } = useSWR(
    USERS_KEY,
    async () => ({ success: true, users: demoUsers() }),
    swrDefaults,
  );
  return {
    users: data?.users ?? [],
    isLoading,
    isError: error,
    mutate,
  };
}

export async function createUser(input: { email: string; role: UserRole; allowedClasses: string[] }) {
  const users = demoUsers();
  const email = input.email.trim().toLowerCase();
  if (users.some((user) => user.email === email)) throw new Error("This email is already a member.");
  const user: PublicProfile = { ...input, email, id: crypto.randomUUID(), firstName: null, lastName: null, status: "Invited" };
  demoSaveUsers([...users, user]);
  return user;
}

export async function updateUser(id: string, input: Partial<Omit<PublicProfile, "id">>) {
  const users = demoUsers();
  const current = users.find((user) => user.id === id);
  if (!current) throw new Error("Could not update user");
  const updated = { ...current, ...input };
  demoSaveUsers(users.map((user) => (user.id === id ? updated : user)));
  return updated;
}

export async function deleteUser(id: string) {
  demoSaveUsers(demoUsers().filter((user) => user.id !== id));
}
