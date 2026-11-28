export type GroupScoreEntry = {
  score: string;
  submitted: boolean;
  submittedAt?: string;
  note?: string;
};

export type ScoresMap = Record<string, string>;
export type GroupScoresMap = Record<string, GroupScoreEntry>;
