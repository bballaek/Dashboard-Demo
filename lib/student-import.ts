import type { Student } from "./demo/seed";

export const MAX_STUDENT_IMPORT_ROWS = 1000;
export const studentColumns = [
  { key: "className", label: "Class" },
  { key: "number", label: "No." },
  { key: "studentId", label: "Student ID" },
  { key: "name", label: "Name" },
  { key: "group", label: "Group" },
] as const satisfies readonly { key: keyof Student; label: string }[];

export function validateImportedStudent(value: unknown): { student: Student | null; error?: string } {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { student: null, error: "Row format is invalid." };
  }
  const row = value as Record<string, unknown>;
  const fields: { key: keyof Student; label: string; required: boolean; default?: string }[] = [
    { key: "className", label: "Class", required: true },
    { key: "number", label: "No.", required: true },
    { key: "studentId", label: "Student ID", required: true },
    { key: "name", label: "Name", required: true },
    { key: "group", label: "Group", required: false, default: "-" },
  ];

  const student: Record<string, string> = {};
  for (const { key, label, required, default: defaultValue } of fields) {
    const val = row[key];
    if (typeof val !== "string") {
      if (!required) {
        student[key] = defaultValue ?? "-";
        continue;
      }
      return { student: null, error: `Column "${label}" is missing.` };
    }
    const trimmed = val.trim();
    if (trimmed.length === 0) {
      if (!required) {
        student[key] = defaultValue ?? "-";
        continue;
      }
      return { student: null, error: `Column "${label}" is empty.` };
    }
    if (trimmed.length > 200) {
      return { student: null, error: `Column "${label}" exceeds 200 characters (${trimmed.length} chars).` };
    }
    student[key] = trimmed;
  }
  return { student: student as unknown as Student };
}

export function parseImportedStudent(value: unknown): Student | null {
  return validateImportedStudent(value).student;
}
