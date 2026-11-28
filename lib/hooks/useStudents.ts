"use client";

import useSWR from "swr";
import { demoSave } from "@/lib/demo/store";
import type { Student } from "@/lib/demo/seed";
import { fetcher, swrDefaults } from "@/lib/hooks/fetcher";

type StudentsResponse = {
  success: boolean;
  students: Student[];
};

export const STUDENTS_KEY = "demo:students";

export function useStudents() {
  const { data, error, isLoading, mutate } = useSWR<StudentsResponse>(STUDENTS_KEY, fetcher, {
    ...swrDefaults,
    revalidateOnMount: true,
    errorRetryCount: 4,
    errorRetryInterval: 750,
  });

  return {
    students: data?.students ?? [],
    isLoading,
    isError: error,
    mutate,
  };
}

export async function saveStudents(students: Student[]) {
  return demoSave<StudentsResponse>({ students });
}
