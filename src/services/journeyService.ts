import {
  Answer,
  ChatMsg,
  DimensionId,
  JourneyState,
  JourneyStats,
  JourneyTurn,
} from "../types";
import {
  coreTurns,
  dimensions,
  followUpTurns,
  journeyTurns,
  lateTurns,
  signals,
  signupTurns,
  totalTurns,
  TOTAL_SIGNAL_WEIGHT,
} from "../data/journeyData";
import { appStorage } from "./storage";

const KEY = "vyb-journey-v2";

const EMPTY: JourneyState = {
  answers: {},
  messages: [],
  sinceBreak: 0,
  paused: false,
  pendingId: null,
  followUpIndex: 0,
  started: false,
};

export function computeStats(answers: Record<string, Answer>): JourneyStats {
  const perSignal: Record<string, number> = {};
  let points = 0;

  for (const a of Object.values(answers)) {
    perSignal[a.signal] = (perSignal[a.signal] ?? 0) + 1;
    points += a.typed ? 1.5 : 1;
  }

  let builtWeight = 0;
  for (const s of signals) {
    builtWeight += Math.min(perSignal[s.id] ?? 0, 1) * s.weight;
  }
  const built = Math.round((builtWeight / TOTAL_SIGNAL_WEIGHT) * 100);

  const p = points / totalTurns;
  const confidence = Math.min(95, Math.round(20 + 75 * (1 - Math.exp(-2 * p))));

  const perDimension = dimensions.map((d) => {
    const ds = signals.filter((s) => s.dim === d.id);
    const w = ds.reduce((sum, x) => sum + x.weight, 0);
    const got = ds.reduce(
      (sum, x) => sum + Math.min(perSignal[x.id] ?? 0, 1) * x.weight,
      0,
    );
    return {
      id: d.id,
      chapter: d.chapter,
      short: d.short,
      coverage: Math.round((got / w) * 100),
    };
  });

  const answered = Object.keys(answers).length;

  return {
    built,
    confidence,
    answered,
    minutes: Math.round(answered * 1.6),
    perDimension,
    nextTopics: perDimension
      .filter((d) => d.coverage < 60)
      .slice(0, 2)
      .map((d) => d.short),
    complete: journeyTurns.every((t) => answers[t.id]),
  };
}

class JourneyService {
  private state: JourneyState = EMPTY;

  constructor() {
    this.hydrate();
    appStorage.subscribe(KEY, () => {
      this.hydrate();
    });
  }

  private hydrate() {
    const raw = appStorage.getItem(KEY);
    if (raw) {
      try {
        const saved = JSON.parse(raw) as Partial<JourneyState>;
        this.state = { ...EMPTY, ...saved };
        if (
          Object.keys(this.state.answers).length > 0 ||
          this.state.messages.length > 0
        ) {
          this.state.started = true;
        }
      } catch {
        this.state = EMPTY;
      }
    } else {
      this.state = EMPTY;
    }
  }

  getState(): JourneyState {
    return this.state;
  }

  getStats(): JourneyStats {
    return computeStats(this.getState().answers);
  }

  private commit(next: JourneyState) {
    this.state = next;
    appStorage.setItem(KEY, JSON.stringify(next));
  }

  getNextTurn(): JourneyTurn | null {
    const { answers, followUpIndex } = this.getState();

    // 1. Core questions first
    const nextCore = coreTurns.find((t) => !answers[t.id]);
    if (nextCore) return nextCore;

    // 2. Late triangulation questions after core is done
    const nextLate = lateTurns.find((t) => !answers[t.id]);
    if (nextLate) return nextLate;

    // 3. Evergreen follow-ups cycling
    const turn = followUpTurns[followUpIndex % followUpTurns.length]!;
    return { ...turn, id: `${turn.id}#${followUpIndex}` };
  }

  start(): void {
    const s = this.getState();
    this.commit({ ...s, started: true });
  }

  recordAnswer(turn: JourneyTurn, text: string, typed: boolean): void {
    const s = this.getState();
    const isFollow = turn.id.startsWith("f-");
    const nextAnswers = {
      ...s.answers,
      [turn.id]: { text, typed, signal: turn.signal, dim: turn.dim },
    };

    this.commit({
      ...s,
      answers: nextAnswers,
      sinceBreak: s.sinceBreak + 1,
      pendingId: null,
      followUpIndex: isFollow ? s.followUpIndex + 1 : s.followUpIndex,
      started: true,
    });
  }

  recordSignup(turnIndex: number, text: string, typed: boolean): void {
    const t = signupTurns[turnIndex];
    if (!t) return;
    const s = this.getState();
    this.commit({
      ...s,
      answers: {
        ...s.answers,
        [t.id]: { text, typed, signal: t.signal, dim: t.dim },
      },
    });
  }

  pushMessages(msgs: ChatMsg[]): void {
    const s = this.getState();
    const merged = [...s.messages, ...msgs].slice(-120);
    this.commit({ ...s, messages: merged });
  }

  setMessages(msgs: ChatMsg[]): void {
    const s = this.getState();
    const trimmed = msgs.slice(-120);
    this.commit({
      ...s,
      messages: trimmed,
      started: trimmed.length > 0 || Object.keys(s.answers).length > 0,
    });
  }

  setPending(id: string | null): void {
    const s = this.getState();
    this.commit({ ...s, pendingId: id });
  }

  clearPending(): void {
    this.setPending(null);
  }

  resetBreak(): void {
    const s = this.getState();
    this.commit({ ...s, sinceBreak: 0 });
  }

  pause(): void {
    const s = this.getState();
    this.commit({ ...s, paused: true });
  }

  resume(): void {
    const s = this.getState();
    this.commit({ ...s, paused: false, sinceBreak: 0 });
  }

  touchSession(day?: number): void {
    const s = this.getState();
    this.commit({
      ...s,
      lastSessionAt: Date.now(),
      ...(day !== undefined ? { lastSessionDay: day } : {}),
    });
  }

  reset(): void {
    this.commit({ ...EMPTY });
  }

  jumpTo(fraction: number): void {
    const s = this.getState();
    const target = Math.round(
      journeyTurns.length * Math.min(1, Math.max(0, fraction)),
    );
    const answers: Record<string, Answer> = {};

    signupTurns.forEach((t) => {
      answers[t.id] = { text: "—", typed: false, signal: t.signal, dim: t.dim };
    });

    journeyTurns.slice(0, target).forEach((t) => {
      answers[t.id] = {
        text: t.quickReplies[0] ?? "—",
        typed: false,
        signal: t.signal,
        dim: t.dim,
      };
    });

    this.commit({
      ...s,
      answers,
      started: true,
      pendingId: null,
      sinceBreak: 0,
      paused: false,
    });
  }

  subscribe(listener: () => void): () => void {
    return appStorage.subscribe(KEY, listener);
  }
}

export const journeyService = new JourneyService();
