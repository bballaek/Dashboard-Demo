"use client";

import type { ReactNode } from "react";
import { Button } from "@base-ui/react/button";
import { Classic } from "loading-dev";
import { SaveReadyIcon, ScoresSavedIcon } from "./custom-icons";
import { cn } from "@/lib/utils";
import styles from "./score-entry.module.css";

export type SaveButtonState = "idle" | "saving" | "saved";

export function SaveButton({
  state,
  label,
  height,
  reserveIcon = false,
  disabled = false,
  variant = "primary",
  busyLabel,
  successLabel = "Saved",
  type = "submit",
  onClick,
  idleIcon,
  displayLabel,
}: {
  state: SaveButtonState;
  label: string;
  height: "h-9" | "h-10";
  reserveIcon?: boolean;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "attendance" | "auth" | "elevated";
  busyLabel?: string;
  successLabel?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  idleIcon?: ReactNode;
  displayLabel?: string;
}) {
  const saving = state === "saving";
  const saved = state === "saved";
  const isAuth = variant === "auth";
  const isElevated = variant === "elevated";
  const showActionLabel = isAuth || isElevated || type === "button";
  const buttonStyle = isAuth
    ? cn("login-button login-primary", styles.authButton)
    : isElevated ? cn("btn-elevated", styles.elevatedButton)
    : variant === "secondary" ? styles.saveButtonSecondary : styles.saveButton;
  const accessibleLabel = saving
    ? busyLabel ?? `Saving ${label.replace(/^Save /, "")}`
    : saved ? (showActionLabel ? successLabel : `Saved ${label.replace(/^Save /, "")}`) : label;
  return <Button type={type} onClick={onClick} disabled={disabled || saving} aria-label={accessibleLabel} aria-busy={saving} data-state={state}
    className={cn(!isAuth && "inline-flex items-center justify-center rounded-md px-3 text-sm font-medium", height, buttonStyle)}>
    <span className={styles.saveFace} aria-hidden="true">
      <span className={styles.saveSizer}>{(reserveIcon || isElevated) && <span className="size-4 shrink-0" />}{displayLabel ?? label}</span>
      <span className={cn(styles.saveLayer, state === "idle" ? styles.saveLayerActive : styles.saveLayerExit)}>{idleIcon ?? (!isAuth && <SaveReadyIcon className="size-4" />)}<span>{displayLabel ?? (showActionLabel ? label : "Save")}</span></span>
      <span className={cn(styles.saveLayer, styles.saveLoadingLayer, saving ? styles.saveLayerActive : styles.saveLayerEnter)}><Classic size={16} color="currentColor" playState={saving ? "running" : "paused"} /></span>
      <span className={cn(styles.saveLayer, saved ? styles.saveLayerActive : styles.saveLayerEnter)}><ScoresSavedIcon className="size-4" /><span>{successLabel}</span></span>
    </span>
  </Button>;
}

// Match the existing label transition so a fast browser write doesn't flash the loader.
export function saveFeedbackCycle() {
  return new Promise<void>((resolve) => setTimeout(resolve, 300));
}

export function paintSaveFeedback() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
}
