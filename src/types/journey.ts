export type DimensionId =
  | "A1"
  | "A2"
  | "A3"
  | "A4"
  | "A5"
  | "A6"
  | "A7"
  | "A8"
  | "A9"
  | "A10";

export type Dimension = {
  id: DimensionId;
  chapter: string;
  short: string;
};

export type Signal = {
  id: string;
  dim: DimensionId;
  weight: number;
};

export type TurnStyle =
  | "hot-take"
  | "rapid-fire"
  | "projective"
  | "situation"
  | "direct";

export type JourneyTurn = {
  id: string;
  dim: DimensionId;
  signal: string;
  style: TurnStyle;
  question: string;
  quickReplies: string[];
  ack: string;
  late?: boolean;
};

export type ChatMsg = {
  from: "vyb" | "you";
  text: string;
  day?: number;
};

export type ChatMessage = ChatMsg;

export type Answer = {
  text: string;
  typed: boolean;
  signal: string;
  dim: DimensionId;
};

export type JourneyState = {
  answers: Record<string, Answer>;
  messages: ChatMsg[];
  sinceBreak: number;
  paused: boolean;
  pendingId: string | null;
  followUpIndex: number;
  started: boolean;
  lastSessionAt?: number;
  lastSessionDay?: number;
};

export type DimensionCoverage = {
  id: DimensionId;
  chapter: string;
  short: string;
  coverage: number;
};

export type JourneyStats = {
  built: number;
  confidence: number;
  answered: number;
  minutes: number;
  perDimension: DimensionCoverage[];
  nextTopics: string[];
  complete: boolean;
};
