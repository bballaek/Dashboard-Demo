"use client";

import { Check } from "lucide-react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { ThemeGlyph } from "@/components/dashboard/custom-icons";
import { setThemePreference, useThemePreference } from "@/components/theme-toggle";

const themes = [
  { value: "light", label: "Light", detail: "Use a light background" },
  { value: "dark", label: "Dark", detail: "Use a dark background" },
  { value: "system", label: "System", detail: "Follow your device setting" },
] as const;

export function AppearanceOptions() {
  const theme = useThemePreference();

  return (
    <RadioGroup
      aria-label="Color theme"
      value={theme}
      onValueChange={setThemePreference}
      className="grid gap-3 p-4 @min-[35rem]:grid-cols-3 sm:p-5"
    >
      {themes.map(({ value, label, detail }) => (
        <Radio.Root
          key={value}
          value={value}
          aria-label={label}
          className="group grid min-w-0 cursor-pointer gap-3 rounded-lg border border-[var(--color-border)] p-3 text-start outline-none hover:bg-[var(--color-surface-muted)] focus-visible:ring-2 focus-visible:ring-ring data-checked:border-[var(--color-border-strong)] data-checked:bg-[var(--color-surface-muted)]"
        >
          <span className="flex items-center justify-between gap-2">
            <span className="grid size-9 place-items-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] text-gray-1100">
              <ThemeGlyph mode={value} className="size-4" aria-hidden="true" />
            </span>
            <span aria-hidden="true" className="grid size-5 place-items-center rounded-full border border-[var(--color-border-strong)] group-data-checked:border-gray-1200 group-data-checked:bg-gray-1200 group-data-checked:text-gray-100">
              <Check className="invisible size-3 group-data-checked:visible" strokeWidth={2} />
            </span>
          </span>
          <span>
            <span className="block text-sm font-medium text-gray-1200">{label}</span>
            <span className="mt-0.5 block text-xs text-gray-1100">{detail}</span>
          </span>
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}
