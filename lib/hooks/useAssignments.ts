"use client";

import useSWR from "swr";
import type { Assignment } from "@/lib/demo/seed";
import { fetcher, swrDefaults } from "@/lib/hooks/fetcher";

export function useAssignments() {
  const { data, error, isLoading } = useSWR<{ assignments: Assignment[] }>("demo:assignments", fetcher, swrDefaults);

  return {
    assignments: data?.assignments ?? [],
    isLoading,
    storageError: error ? "Assignments could not be loaded." : "",
  };
}
