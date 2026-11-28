"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";

export type ThemePreference = "light" | "dark" | "system";
const themeKey = "dashboard-theme";
let transientTheme: ThemePreference | undefined;

export const themeScript = `try{const preference=localStorage.getItem("dashboard-theme");document.documentElement.classList.toggle("dark",preference==="dark"||((preference!=="light")&&matchMedia("(prefers-color-scheme: dark)").matches));}catch{document.documentElement.classList.toggle("dark",matchMedia("(prefers-color-scheme: dark)").matches);}`;

export function getThemePreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(themeKey);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return transientTheme ?? (document.documentElement.classList.contains("dark") ? "dark" : "light");
  }
}

function subscribeTheme(callback: () => void) {
  window.addEventListener("theme-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("theme-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function serverTheme(): ThemePreference {
  return "system";
}

export function useThemePreference() {
  return useSyncExternalStore(subscribeTheme, getThemePreference, serverTheme);
}

function disableAnimation() {
  if (typeof document === "undefined") return () => {};
  const css = document.createElement("style");
  css.appendChild(
    document.createTextNode(
      "*,*::before,*::after{-webkit-transition:none!important;-moz-transition:none!important;-o-transition:none!important;-ms-transition:none!important;transition:none!important}",
    ),
  );
  document.head.appendChild(css);

  return () => {
    // Force reflow so computed styles update instantly
    (() => window.getComputedStyle(document.body))();

    // Re-enable transitions on the next tick
    setTimeout(() => {
      if (document.head.contains(css)) {
        document.head.removeChild(css);
      }
    }, 1);
  };
}

function applyTheme(theme: ThemePreference) {
  if (typeof document === "undefined") return;
  const enable = disableAnimation();
  document.documentElement.classList.toggle(
    "dark",
    theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches),
  );
  window.dispatchEvent(new CustomEvent("theme-change", { detail: theme }));
  enable();
}

export function toggleTheme() {
  const next = { light: "dark", dark: "system", system: "light" }[getThemePreference()] as ThemePreference;
  setThemePreference(next);
}

export function setThemePreference(theme: ThemePreference) {
  transientTheme = theme;
  // Persist first so subscribers read the new preference when theme-change fires.
  try { localStorage.setItem(themeKey, theme); } catch { /* Keep theme usable when storage is unavailable. */ }
  applyTheme(theme);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const syncTheme = () => applyTheme(getThemePreference());
    syncTheme();
    media.addEventListener("change", syncTheme);
    window.addEventListener("storage", syncTheme);
    return () => {
      media.removeEventListener("change", syncTheme);
      window.removeEventListener("storage", syncTheme);
    };
  }, []);
  return children;
}
