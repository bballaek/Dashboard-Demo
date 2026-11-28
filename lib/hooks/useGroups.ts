"use client";

import useSWR from "swr";
import { demoSave } from "@/lib/demo/store";
import type { ActivityGroup, GroupAssessment, GroupTask } from "@/lib/demo/seed";
import type { GroupScoresMap } from "@/lib/demo/types";
import { fetcher, swrDefaults } from "@/lib/hooks/fetcher";

type GroupsResponse = { success: boolean; groups: ActivityGroup[] };
type GroupScoresResponse = { success: boolean; groupScores: GroupScoresMap };
type GroupAssessmentsResponse = { success: boolean; groupAssessments: GroupAssessment[] };
type GroupTasksResponse = { success: boolean; groupTasks: GroupTask[] };

export const GROUPS_KEY = "demo:groups";
export const GROUP_SCORES_KEY = "demo:groupScores";
export const GROUP_ASSESSMENTS_KEY = "demo:groupAssessments";
export const GROUP_TASKS_KEY = "demo:groupTasks";

export function useGroups() {
  const { data, error, isLoading, mutate } = useSWR<GroupsResponse>(GROUPS_KEY, fetcher, swrDefaults);
  return {
    groups: data?.groups ?? [],
    isLoading,
    isError: error,
    mutate,
  };
}

export function useGroupScores() {
  const { data, error, isLoading, mutate } = useSWR<GroupScoresResponse>(GROUP_SCORES_KEY, fetcher, swrDefaults);
  return {
    groupScores: data?.groupScores ?? {},
    isLoading,
    isError: error,
    mutate,
  };
}

export function useGroupAssessments() {
  const { data, error, isLoading, mutate } = useSWR<GroupAssessmentsResponse>(
    GROUP_ASSESSMENTS_KEY,
    fetcher,
    swrDefaults,
  );
  return {
    groupAssessments: data?.groupAssessments ?? [],
    isLoading,
    isError: error,
    mutate,
  };
}

export function useGroupTasks() {
  const { data, error, isLoading, mutate } = useSWR<GroupTasksResponse>(GROUP_TASKS_KEY, fetcher, swrDefaults);
  return {
    groupTasks: data?.groupTasks ?? [],
    isLoading,
    isError: error,
    mutate,
  };
}

export async function saveGroups(groups: ActivityGroup[]) {
  return demoSave<GroupsResponse>({ groups });
}

export async function saveGroupScores(groupScores: GroupScoresMap) {
  return demoSave<GroupScoresResponse>({ groupScores });
}

export async function saveGroupAssessments(groupAssessments: GroupAssessment[]) {
  return demoSave<GroupAssessmentsResponse>({ groupAssessments });
}

export async function saveGroupTasks(groupTasks: GroupTask[]) {
  return demoSave<GroupTasksResponse>({ groupTasks });
}
