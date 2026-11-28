/**
 * In-memory demo backend. Nothing leaves the browser tab:
 * edits live until the page is reloaded, then the mock data is restored.
 */
import type { PublicProfile } from "@/lib/user";
import {
  initialActivityGroups,
  initialAssignments,
  initialGroupAssessments,
  initialGroupTasks,
  initialStudents,
  type Student,
} from "./seed";
import { createMockData } from "./mock-data";
import { buildOverview } from "./overview";

function createState() {
  return structuredClone({
    ...createMockData(),
    students: initialStudents,
    assignments: initialAssignments,
    groups: initialActivityGroups,
    groupTasks: initialGroupTasks,
    groupAssessments: initialGroupAssessments,
  });
}

export type DemoState = ReturnType<typeof createState>;
type Resource = keyof DemoState;

const state = createState();

/** Keys look like "demo:students". */
export async function demoFetcher<T>(key: string): Promise<T> {
  const path = key.replace(/^demo:/, "");

  if (path === "overview") {
    return { overview: buildOverview(state) } as T;
  }
  if (path === "me") {
    return { profile: structuredClone(state.users[0]) } as T;
  }

  return structuredClone({ success: true, [path]: state[path as Resource] }) as T;
}

/** Replace one or more collections and echo them back, like a save response. */
export async function demoSave<T>(patch: Partial<DemoState>): Promise<T> {
  Object.assign(state, structuredClone(patch));
  return structuredClone({ success: true, ...patch }) as T;
}

export function demoImportStudents(students: Student[]) {
  const seen = new Set(state.students.map(({ studentId }) => studentId));
  const added = students.filter(({ studentId }) => !seen.has(studentId));
  state.students.push(...structuredClone(added));
  return added.length;
}

export function demoUsers() {
  return structuredClone(state.users);
}

export function demoSaveUsers(users: PublicProfile[]) {
  state.users = structuredClone(users);
}
