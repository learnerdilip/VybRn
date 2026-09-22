import { FeedbackEntry, IntroStatus } from "./match";

export type ActivityEntry = {
  id: string;
  title: string;
  detail: string;
  at: number;
};

export type NotificationEntry = {
  id: string;
  title: string;
  body: string;
  at: number;
  read: boolean;
  to?: string;
};

export type Plan = {
  id: string;
  name: string;
  price: string;
  duration: string;
  blurb: string;
  features: string[];
  guaranteed: boolean;
  highlighted: boolean;
};

export type DemoState = {
  day: number;
  planId: string | null;
  pendingPlanId: string | null;
  intros: Record<string, IntroStatus>;
  feedback: FeedbackEntry[];
  activity: ActivityEntry[];
  notifications: NotificationEntry[];
  announced: string[];
  chatNudges: string[];
};
