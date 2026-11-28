import type { PublicProfile } from "@/lib/user";
import type { GroupScoresMap, ScoresMap } from "./types";
import { initialAssignments, initialStudents } from "./seed";

function mockScores() {
  const scores: ScoresMap = {};
  const ratios = [0.95, 0.8, 0.9, 0.7, 0.85, 0.75, 1, 0.65];

  for (const assignment of initialAssignments) {
    if (assignment.status === "Draft") continue;
    initialStudents.forEach((student, index) => {
      if (student.className !== assignment.className) return;
      // Leave a few cells empty so the demo has work left to score.
      if ((assignment.id + index) % 7 === 0) return;
      scores[`${assignment.id}:${student.studentId}`] = String(Math.round(assignment.score * ratios[(assignment.id + index) % ratios.length]));
    });
  }
  return scores;
}

const groupScores: GroupScoresMap = {
  "8:1A": { score: "92", submitted: true, submittedAt: "2026-11-18" },
  "8:1B": { score: "", submitted: true, submittedAt: "2026-11-19" },
  "9:2A": { score: "45", submitted: true, submittedAt: "2026-11-17" },
};

const users: PublicProfile[] = [
  { id: "demo-admin", email: "demo.admin@example.com", firstName: "Demo", lastName: "User", role: "admin", allowedClasses: [], status: "Active" },
  { id: "demo-teacher-1", email: "somchai@example.com", firstName: "Somchai", lastName: "Jaidee", role: "teacher", allowedClasses: ["M.1"], status: "Active" },
  { id: "demo-teacher-2", email: "malee@example.com", firstName: "Malee", lastName: "Srisai", role: "teacher", allowedClasses: ["M.2"], status: "Invited" },
];

export function createMockData() {
  return { scores: mockScores(), groupScores, users };
}
