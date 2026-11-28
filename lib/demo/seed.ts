export type Student = {
  className: string;
  number: string;
  studentId: string;
  name: string;
  group: string;
};

export const initialStudents: Student[] = [
  { className: "M.1", number: "01", studentId: "ST-2026-001", name: "Aekkarat Wongsuwan", group: "Group A" },
  { className: "M.1", number: "02", studentId: "ST-2026-002", name: "Kitipat Rattanaseth", group: "Group A" },
  { className: "M.1", number: "03", studentId: "ST-2026-003", name: "Nicha Srisuk", group: "Group A" },
  { className: "M.1", number: "04", studentId: "ST-2026-004", name: "Mali Charoen", group: "Group B" },
  { className: "M.1", number: "05", studentId: "ST-2026-005", name: "Thanawat Phrom", group: "Group B" },
  { className: "M.2", number: "01", studentId: "ST-2026-006", name: "Pimchanok Kiet", group: "Group A" },
  { className: "M.2", number: "02", studentId: "ST-2026-007", name: "Kawin Rattanakul", group: "Group B" },
  { className: "M.2", number: "03", studentId: "ST-2026-008", name: "Anong Suksan", group: "Group B" },
];

export const DEFAULT_ASSIGNMENT_TYPES = ["Worksheet", "Group", "Exam"] as const;
export type AssignmentType = (typeof DEFAULT_ASSIGNMENT_TYPES)[number] | string;

export type Assignment = {
  id: number;
  code: string;
  assignment: string;
  type: string;
  status: string;
  className: string;
  score: number;
  teacher: string;
  detail: string;
};

export const initialAssignments: Assignment[] = [
  { id: 1, code: "1.1", assignment: "Algebra practice", type: "Worksheet", status: "Published", className: "M.1", score: 20, teacher: "Kru Somchai", detail: "Complete exercises 1–10 on linear equations." },
  { id: 2, code: "1.2", assignment: "Reading journal", type: "Worksheet", status: "Published", className: "M.1", score: 10, teacher: "Kru Siriporn", detail: "Read a short story and write a summary." },
  { id: 3, code: "2.1", assignment: "Science project", type: "Group", status: "Draft", className: "M.2", score: 30, teacher: "Kru Anan", detail: "Plan an experiment about plant growth." },
  { id: 4, code: "2.2", assignment: "Thai essay", type: "Worksheet", status: "Published", className: "M.2", score: 20, teacher: "Kru Malee", detail: "Write an essay about your community." },
  { id: 5, code: "1.3", assignment: "Geography worksheet", type: "Worksheet", status: "Closed", className: "M.1", score: 15, teacher: "Kru Somchai", detail: "Identify the regions and major rivers of Thailand." },
  { id: 6, code: "2.3", assignment: "Vocabulary quiz", type: "Exam", status: "Closed", className: "M.2", score: 10, teacher: "Kru Siriporn", detail: "Review vocabulary from unit 3." },
  { id: 7, code: "1.4", assignment: "Midterm Exam", type: "Exam", status: "Published", className: "M.1", score: 50, teacher: "Kru Somchai", detail: "Midterm examination on Unit 1–3." },
  { id: 8, code: "1.5", assignment: "Science Fair Project", type: "Group", status: "Published", className: "M.1", score: 100, teacher: "Kru Somchai", detail: "Hands-on experiment and poster presentation." },
  { id: 9, code: "2.4", assignment: "Environmental Case Study", type: "Group", status: "Published", className: "M.2", score: 50, teacher: "Kru Anan", detail: "Field research and presentation on sustainability." },
];

export type ActivityGroup = {
  /** e.g. "1A", "2B", "3C" */
  id: string;
  number: string;
  letter: string;
  name: string;
  className: string;
  description: string;
  studentIds: string[];
};

export const initialActivityGroups: ActivityGroup[] = [
  { id: "1A", number: "1", letter: "A", name: "Alpha Team", className: "M.1", description: "Science project group", studentIds: ["ST-2026-001", "ST-2026-002", "ST-2026-003"] },
  { id: "1B", number: "1", letter: "B", name: "Beta Squad", className: "M.1", description: "Reading club group", studentIds: ["ST-2026-004", "ST-2026-005"] },
  { id: "2A", number: "2", letter: "A", name: "Solar Group", className: "M.2", description: "Environmental science", studentIds: ["ST-2026-006", "ST-2026-007"] },
  { id: "2B", number: "2", letter: "B", name: "Lunar Group", className: "M.2", description: "Essay writing team", studentIds: ["ST-2026-008"] },
  { id: "3A", number: "3", letter: "A", name: "Gamma Circle", className: "M.1", description: "Geography fieldwork", studentIds: [] },
  { id: "3B", number: "3", letter: "B", name: "Delta Force", className: "M.2", description: "Vocabulary challenge", studentIds: [] },
];

export type GroupTask = {
  id: string;
  title: string;
  className: string;
  maxScore: number;
  dueDate: string;
  description: string;
  milestones: string[];
};

export const initialGroupTasks: GroupTask[] = [
  {
    id: "task-1",
    title: "Science Fair Project",
    className: "M.1",
    maxScore: 100,
    dueDate: "2026-12-15",
    description: "Hands-on experiment, scientific report, and poster presentation.",
    milestones: [
      "Topic approval & outline",
      "Experiment methodology & draft",
      "Data collection & results",
      "Final poster & presentation",
    ],
  },
  {
    id: "task-2",
    title: "Environmental Case Study",
    className: "M.2",
    maxScore: 50,
    dueDate: "2026-12-20",
    description: "Field research on local environmental sustainability.",
    milestones: [
      "Proposal & site selection",
      "Field data collection",
      "Report draft & analysis",
      "Final presentation",
    ],
  },
  {
    id: "task-3",
    title: "Community Survey & Presentation",
    className: "M.1",
    maxScore: 40,
    dueDate: "2026-12-28",
    description: "Conduct community survey and present statistical findings.",
    milestones: [
      "Survey questionnaire design",
      "Data gathering & interviews",
      "Slide deck & analysis",
    ],
  },
];

export type Milestone = {
  id: string;
  title: string;
  completed: boolean;
};

export type RubricScore = {
  name: string;
  score: number;
  maxScore: number;
};

export type GroupCheckStatus = "Pending" | "In Progress" | "Submitted" | "Needs Revision" | "Completed";

export type GroupAssessment = {
  groupId: string;
  taskName: string;
  status: GroupCheckStatus;
  milestones: Milestone[];
  rubric: RubricScore[];
  score: number | null;
  maxScore: number;
  feedback: string;
  lastUpdated: string;
};

export const initialGroupAssessments: GroupAssessment[] = [
  {
    groupId: "1A",
    taskName: "Science Fair Project",
    status: "Completed",
    score: 92,
    maxScore: 100,
    milestones: [
      { id: "m1", title: "Topic approval & outline", completed: true },
      { id: "m2", title: "Experiment methodology & draft", completed: true },
      { id: "m3", title: "Data collection & results", completed: true },
      { id: "m4", title: "Final poster & presentation", completed: true },
    ],
    rubric: [
      { name: "Content & Research", score: 38, maxScore: 40 },
      { name: "Teamwork & Collaboration", score: 28, maxScore: 30 },
      { name: "Presentation & Delivery", score: 26, maxScore: 30 },
    ],
    feedback: "Excellent scientific methodology, clear poster layout, and balanced teamwork.",
    lastUpdated: "2026-11-18",
  },
  {
    groupId: "1B",
    taskName: "Science Fair Project",
    status: "Submitted",
    score: null,
    maxScore: 100,
    milestones: [
      { id: "m1", title: "Topic approval & outline", completed: true },
      { id: "m2", title: "Experiment methodology & draft", completed: true },
      { id: "m3", title: "Data collection & results", completed: true },
      { id: "m4", title: "Final poster & presentation", completed: false },
    ],
    rubric: [
      { name: "Content & Research", score: 0, maxScore: 40 },
      { name: "Teamwork & Collaboration", score: 0, maxScore: 30 },
      { name: "Presentation & Delivery", score: 0, maxScore: 30 },
    ],
    feedback: "Submitted ahead of deadline. Ready for evaluation.",
    lastUpdated: "2026-11-19",
  },
  {
    groupId: "2A",
    taskName: "Environmental Case Study",
    status: "In Progress",
    score: 45,
    maxScore: 50,
    milestones: [
      { id: "m1", title: "Proposal & site selection", completed: true },
      { id: "m2", title: "Field data collection", completed: true },
      { id: "m3", title: "Report draft & analysis", completed: false },
      { id: "m4", title: "Final presentation", completed: false },
    ],
    rubric: [
      { name: "Proposal & Research", score: 19, maxScore: 20 },
      { name: "Fieldwork Execution", score: 14, maxScore: 15 },
      { name: "Final Report", score: 12, maxScore: 15 },
    ],
    feedback: "Great progress on fieldwork samples. Ensure comparative chart is included.",
    lastUpdated: "2026-11-17",
  },
  {
    groupId: "2B",
    taskName: "Environmental Case Study",
    status: "Needs Revision",
    score: 28,
    maxScore: 50,
    milestones: [
      { id: "m1", title: "Proposal & site selection", completed: true },
      { id: "m2", title: "Field data collection", completed: false },
      { id: "m3", title: "Report draft & analysis", completed: false },
      { id: "m4", title: "Final presentation", completed: false },
    ],
    rubric: [
      { name: "Proposal & Research", score: 12, maxScore: 20 },
      { name: "Fieldwork Execution", score: 8, maxScore: 15 },
      { name: "Final Report", score: 8, maxScore: 15 },
    ],
    feedback: "Field data lacks sufficient survey sample size. Please gather 10 more responses.",
    lastUpdated: "2026-11-16",
  },
  {
    groupId: "3A",
    taskName: "Science Fair Project",
    status: "Pending",
    score: null,
    maxScore: 100,
    milestones: [
      { id: "m1", title: "Topic approval & outline", completed: false },
      { id: "m2", title: "Experiment methodology & draft", completed: false },
      { id: "m3", title: "Data collection & results", completed: false },
      { id: "m4", title: "Final poster & presentation", completed: false },
    ],
    rubric: [
      { name: "Content & Research", score: 0, maxScore: 40 },
      { name: "Teamwork & Collaboration", score: 0, maxScore: 30 },
      { name: "Presentation & Delivery", score: 0, maxScore: 30 },
    ],
    feedback: "",
    lastUpdated: "2026-11-15",
  },
  {
    groupId: "3B",
    taskName: "Environmental Case Study",
    status: "Pending",
    score: null,
    maxScore: 50,
    milestones: [
      { id: "m1", title: "Proposal & site selection", completed: false },
      { id: "m2", title: "Field data collection", completed: false },
      { id: "m3", title: "Report draft & analysis", completed: false },
      { id: "m4", title: "Final presentation", completed: false },
    ],
    rubric: [
      { name: "Proposal & Research", score: 0, maxScore: 20 },
      { name: "Fieldwork Execution", score: 0, maxScore: 15 },
      { name: "Final Report", score: 0, maxScore: 15 },
    ],
    feedback: "",
    lastUpdated: "2026-11-15",
  },
];
