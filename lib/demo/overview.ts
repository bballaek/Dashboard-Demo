import type { DemoState } from "./store";

export function buildOverview(state: DemoState) {
  const published = state.assignments.filter(({ status }) => status === "Published");

  return {
    studentCount: state.students.length,
    classCount: new Set(state.students.map(({ className }) => className)).size,
    groupCount: state.groups.length,
    emptyGroups: state.groups.filter(({ studentIds }) => !studentIds.length).length,
    assignmentCount: state.assignments.length,
    publishedCount: published.length,
    published: [...published].sort((a, b) => b.id - a.id).slice(0, 4),
  };
}

export type DashboardOverview = ReturnType<typeof buildOverview>;
