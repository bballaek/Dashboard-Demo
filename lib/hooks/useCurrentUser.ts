"use client";

import useSWR from "swr";
import { fetcher, swrDefaults } from "./fetcher";
import type { PublicProfile } from "@/lib/user";

export const CURRENT_USER_KEY = "demo:me";

export function useCurrentUser() {
  const { data, error, isLoading, mutate } = useSWR<{ profile: PublicProfile }>(
    CURRENT_USER_KEY,
    fetcher,
    swrDefaults,
  );

  return {
    profile: data?.profile,
    isAdmin: data?.profile?.role === "admin",
    isLoading,
    isError: error,
    mutate,
  };
}
