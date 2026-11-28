"use client";

import useSWR from "swr";
import { demoSave } from "@/lib/demo/store";
import type { ScoresMap } from "@/lib/demo/types";
import { fetcher, swrDefaults } from "@/lib/hooks/fetcher";

type ScoresResponse = {
  success: boolean;
  scores: ScoresMap;
};

export const SCORES_KEY = "demo:scores";

export function useScores() {
  const { data, error, isLoading, mutate } = useSWR<ScoresResponse>(SCORES_KEY, fetcher, swrDefaults);

  return {
    scores: data?.scores ?? {},
    isLoading,
    isError: error,
    mutate,
  };
}

export async function saveScores(scores: ScoresMap) {
  return demoSave<ScoresResponse>({ scores });
}
