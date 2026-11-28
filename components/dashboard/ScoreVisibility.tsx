"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Button } from "@base-ui/react/button";
import { Eye, EyeOff } from "lucide-react";

const ScoreVisibilityContext = createContext({ scoresHidden: false, toggleScores: () => {} });

export function ScoreVisibilityProvider({ children }: { children: ReactNode }) {
  const [scoresHidden, setScoresHidden] = useState(false);
  return (
    <ScoreVisibilityContext.Provider value={{ scoresHidden, toggleScores: () => setScoresHidden((hidden) => !hidden) }}>
      {children}
    </ScoreVisibilityContext.Provider>
  );
}

export function useScoreVisibility() {
  return useContext(ScoreVisibilityContext);
}

export function ScoreVisibilityToggle() {
  const { scoresHidden, toggleScores } = useScoreVisibility();
  const label = scoresHidden ? "Show scores" : "Hide scores";
  const Icon = scoresHidden ? EyeOff : Eye;

  return (
    <Button
      type="button"
      aria-label={label}
      title={label}
      onClick={toggleScores}
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-gray-1100 hover:bg-gray-200 hover:text-gray-1200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
    >
      <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
    </Button>
  );
}
