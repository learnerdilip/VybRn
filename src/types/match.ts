import { DimensionId } from "./journey";

export type MatchDimension = {
  dim: DimensionId;
  stars: number;
  detail: string;
};

export type MatchProfile = {
  id: string;
  name: string;
  age: number;
  city: string;
  profession: string;
  initials: string;
  intro: string;
  dimensions: MatchDimension[];
  stars: number;
  score: number;
};

export type IntroStatus = "new" | "requested" | "scheduled" | "reviewed" | "passed";

export type MatchStatus = "Introduction pending" | "Date scheduled" | "Feedback needed" | "New introduction";

export type Introduction = {
  id: string;
  status: IntroStatus;
  unlocked: boolean;
  unlockAt: number;
};

export type FeedbackEntry = {
  matchId: string;
  name: string;
  choice: string;
  note: string;
  at: number;
};
