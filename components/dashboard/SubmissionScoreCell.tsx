"use client";

import { Button } from "@base-ui/react/button";
import { Input } from "@base-ui/react/input";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function SubmissionScoreCell({
  inputId, label, score, maxScore, submitted, scoresHidden, onToggleSubmitted, onScoreChange,
}: {
  inputId: string;
  label: string;
  score: string;
  maxScore: number;
  submitted: boolean;
  scoresHidden: boolean;
  onToggleSubmitted: () => void;
  onScoreChange: (value: string) => void;
}) {
  return (
    <div className="inline-flex h-7.5 items-center justify-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] p-0.5 shadow-xs">
      <Button
        type="button"
        aria-label={`Submitted: ${label}`}
        aria-pressed={submitted}
        title={submitted ? "Mark as not submitted" : "Mark as submitted"}
        onClick={onToggleSubmitted}
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-[calc(var(--radius-md)-3px)] border text-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
          submitted
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
            : "border-[var(--color-border)] text-gray-1100 hover:border-gray-1100 hover:text-gray-1200",
        )}
      >
        {submitted ? <Check className="size-3 stroke-[2.5]" aria-hidden="true" /> : <span aria-hidden="true">-</span>}
      </Button>
      <Input
        id={inputId}
        aria-label={`Score: ${label}`}
        type="number"
        min={0}
        max={maxScore}
        step="any"
        value={score}
        placeholder="-"
        onChange={(event) => onScoreChange(event.target.value)}
        className={cn("h-6 w-9 rounded-[calc(var(--radius-md)-3px)] border-0 bg-transparent text-center text-xs font-semibold tabular-nums text-gray-1200 outline-none focus:bg-gray-200/60 focus:ring-1 focus:ring-ring [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none", scoresHidden && "invisible")}
      />
    </div>
  );
}
