"use client";

import { useRef, useState, type DragEvent } from "react";
import { Button } from "@base-ui/react/button";
import { Download, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { demoImportStudents } from "@/lib/demo/store";
import type { Student } from "@/lib/demo/seed";
import { exportTableCsv, readTableCsv } from "@/lib/table-csv";
import { MAX_STUDENT_IMPORT_ROWS, validateImportedStudent, studentColumns } from "@/lib/student-import";
import { ResponsiveDrawer, ResponsiveDrawerClose, ResponsiveDrawerDescription, ResponsiveDrawerTitle } from "./ResponsiveDrawer";
import { SaveButton, saveFeedbackCycle, type SaveButtonState } from "./SaveButton";

const headers = studentColumns.map(({ label }) => label);
const examples: Student[] = [
  { className: "M.1", number: "01", studentId: "EXAMPLE-001", name: "Example Student", group: "Group A" },
  { className: "M.2", number: "02", studentId: "EXAMPLE-002", name: "Sample Student", group: "Group B" },
];
const previewLimit = 20;
const buttonClass = "inline-flex min-h-9 items-center justify-center gap-2 rounded-md border border-[var(--color-border)] px-3 text-sm hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50";

export function StudentImportDrawer({
  open, onOpenChange, students, onImported,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  students: Student[];
  onImported: (count: number, skipped: number) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const readId = useRef(0);
  const [file, setFile] = useState<{ name: string; rows: Student[] } | null>(null);
  const [reading, setReading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const importInFlight = useRef(false);
  const [importState, setImportState] = useState<SaveButtonState>("idle");
  const importing = importState !== "idle";
  const [error, setError] = useState("");

  const seen = new Set(students.map(({ studentId }) => studentId));
  const eligible = (file?.rows ?? []).filter(({ studentId }) => {
    if (seen.has(studentId)) return false;
    seen.add(studentId);
    return true;
  });
  const skipped = (file?.rows.length ?? 0) - eligible.length;
  const preview = file ? eligible : examples;

  function close() {
    readId.current++;
    onOpenChange(false);
    setFile(null);
    setReading(false);
    setDragging(false);
    setError("");
  }

  async function readFiles(files: FileList) {
    const currentRead = ++readId.current;
    setFile(null);
    setError("");
    setReading(false);
    if (files.length !== 1 || !files[0].name.toLowerCase().endsWith(".csv")) {
      setError("Choose one CSV file.");
      return;
    }
    const selected = files[0];
    if (selected.size > 2 * 1024 * 1024) {
      setError("Choose a CSV file no larger than 2 MB.");
      return;
    }
    setReading(true);
    try {
      let records: string[][];
      try {
        records = await readTableCsv(selected, headers);
      } catch (e) {
        try {
          records = await readTableCsv(selected, headers.slice(0, 4));
        } catch {
          throw e;
        }
      }
      const validRecords = records.filter((r) => r.some((c) => c && c.trim().length > 0));
      if (validRecords.length > MAX_STUDENT_IMPORT_ROWS) {
        throw new Error(`A file can contain up to ${MAX_STUDENT_IMPORT_ROWS} students.`);
      }
      const rows = validRecords.map(([className, number, studentId, name, group], index) => {
        const result = validateImportedStudent({ className, number, studentId, name, group });
        if (!result.student) {
          throw new Error(`Row ${index + 2}: ${result.error}`);
        }
        return result.student;
      });
      if (readId.current === currentRead) setFile({ name: selected.name, rows });
    } catch (error) {
      if (readId.current !== currentRead) return;
      const message = error instanceof Error ? error.message : "";
      setError(message === "Invalid CSV columns" || message === "Unclosed CSV quote" || !message
        ? "Check the CSV format and column headings against the template."
        : message);
    } finally {
      if (readId.current === currentRead) setReading(false);
    }
  }

  function drop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (!importing && event.dataTransfer.files.length) void readFiles(event.dataTransfer.files);
  }

  async function importStudents() {
    if (!eligible.length || importInFlight.current || reading) return;
    importInFlight.current = true;
    setImportState("saving");
    setError("");
    const feedbackComplete = saveFeedbackCycle();
    try {
      const imported = demoImportStudents(eligible);
      await feedbackComplete;
      setImportState("saved");
      await saveFeedbackCycle();
      onImported(imported, skipped + eligible.length - imported);
      close();
    } catch (error) {
      await feedbackComplete;
      setError(error instanceof Error ? error.message : "Could not import students.");
    } finally {
      importInFlight.current = false;
      setImportState("idle");
    }
  }

  return (
    <ResponsiveDrawer open={open} onOpenChange={(nextOpen) => { if (!nextOpen && !importing) close(); }} desktopWidth="max-w-xl">
      <header className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--color-border)] px-5 py-4">
        <div>
          <ResponsiveDrawerTitle className="text-base font-semibold text-gray-1200">Import students</ResponsiveDrawerTitle>
          <ResponsiveDrawerDescription className="mt-1 text-sm text-gray-1100">Review your CSV before adding students to the directory.</ResponsiveDrawerDescription>
        </div>
        <ResponsiveDrawerClose disabled={importing} aria-label="Close import drawer" className={cn(buttonClass, "size-9 shrink-0 px-0")}>
          <X className="size-4" aria-hidden="true" />
        </ResponsiveDrawerClose>
      </header>
      <div className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto overscroll-contain px-5 py-4">
        <div
          onDragOver={(event) => { event.preventDefault(); if (!importing) setDragging(true); }}
          onDragLeave={(event) => {
            if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setDragging(false);
          }}
          onDrop={drop}
          className={cn("grid justify-items-center gap-2 rounded-lg border border-dashed p-5 text-center", dragging
            ? "border-ring bg-gray-200" : "border-[var(--color-border-strong)] bg-[var(--color-surface-muted)]")}
        >
          <Upload className="size-5 text-gray-1100" aria-hidden="true" />
          <p className="text-sm font-medium text-gray-1200">Drop your CSV file here</p>
          <p className="text-xs text-gray-1100">Up to 2 MB and {MAX_STUDENT_IMPORT_ROWS.toLocaleString("en")} students</p>
          <input ref={input} type="file" accept=".csv,text/csv" hidden onChange={(event) => {
            if (event.currentTarget.files?.length) void readFiles(event.currentTarget.files);
            event.currentTarget.value = "";
          }} />
          <Button disabled={importing} className={buttonClass} onClick={() => input.current?.click()}>
            {file ? "Choose another CSV" : "Choose CSV"}
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-medium text-gray-1200">{file ? "Import preview" : "Template preview"}</h3>
          <Button className={buttonClass} onClick={() => exportTableCsv("student-import-template.csv", [
            headers, ...examples.map((student) => studentColumns.map(({ key }) => student[key])),
          ])}>
            <Download className="size-4" aria-hidden="true" /> Download template
          </Button>
        </div>
        <p role="status" className="text-sm text-gray-1100 [overflow-wrap:anywhere]">
          {reading ? "Reading CSV…" : file
            ? `${file.name} · ${eligible.length} ready to import${skipped ? ` · ${skipped} duplicate IDs skipped` : ""}`
            : "Replace the example rows with your student data."}
        </p>
        {preview.length > 0 && (
          <div role="region" aria-label="CSV preview rows" tabIndex={0} className="overflow-x-auto rounded-lg border border-[var(--color-border)] focus-visible:outline-2 focus-visible:outline-ring">
            <table className="w-full border-collapse text-start text-xs">
              <thead className="bg-[var(--color-surface-muted)] text-gray-1100">
                <tr>{headers.map((label) => <th key={label} scope="col" className="whitespace-nowrap px-3 py-2 text-start font-medium">{label}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] text-gray-1200">
                {preview.slice(0, previewLimit).map((student) => (
                  <tr key={student.studentId}>{studentColumns.map(({ key }) => <td key={key} className="max-w-40 px-3 py-2 [overflow-wrap:anywhere]">{student[key]}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {preview.length > previewLimit && <p className="text-xs text-gray-1100">Showing the first {previewLimit} of {preview.length} rows.</p>}
        {error && <p role="alert" className="text-sm text-[var(--color-danger)]">{error}</p>}
      </div>
      <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-[var(--color-border)] px-5 py-4">
        <Button className={buttonClass} disabled={importing} onClick={close}>Cancel</Button>
        <SaveButton type="button" variant="elevated" height="h-9" state={importState}
          label="Import students" busyLabel="Importing students" successLabel="Imported"
          disabled={!eligible.length || reading || importing} onClick={() => void importStudents()} />
        <span role="status" className="sr-only">
          {importState === "saving" ? "Importing students" : importState === "saved" ? "Students imported" : ""}
        </span>
      </footer>
    </ResponsiveDrawer>
  );
}
