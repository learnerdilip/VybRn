import {
  ActivityEntry,
  DemoState,
  FeedbackEntry,
  Introduction,
  IntroStatus,
  NotificationEntry,
  Plan,
} from "../types";
import { matchList, plans } from "../data/matchData";
import { appStorage } from "./storage";

const KEY = "vyb-demo-v1";

export const introUnlockAt: Record<string, number> = { "1": 30, "2": 65 };

export const introStatusLabel: Record<IntroStatus, string> = {
  new: "New introduction",
  requested: "Introduction requested",
  scheduled: "Date scheduled",
  reviewed: "Feedback shared",
  passed: "Passed",
};

const EMPTY: DemoState = {
  day: 1,
  planId: null,
  pendingPlanId: null,
  intros: {},
  feedback: [],
  activity: [],
  notifications: [],
  announced: [],
  chatNudges: [],
};

function rid(): string {
  return Math.random().toString(36).slice(2, 9);
}

class DemoService {
  private state: DemoState = EMPTY;
  private claimed = new Set<string>();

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
        const saved = { ...EMPTY, ...(JSON.parse(raw) as Partial<DemoState>) };
        this.claimed = new Set([...saved.announced, ...saved.chatNudges]);
        this.state = saved;
      } catch {
        this.state = EMPTY;
      }
    } else {
      this.state = EMPTY;
    }
  }

  getState(): DemoState {
    return this.state;
  }

  private commit(next: DemoState) {
    this.state = next;
    appStorage.setItem(KEY, JSON.stringify(next));
  }

  getPlan(): Plan | null {
    const { planId } = this.getState();
    return plans.find((p) => p.id === planId) ?? null;
  }

  getPlanLabel(): string {
    const plan = this.getPlan();
    const { day } = this.getState();
    if (plan) return plan.name;
    return `7-day trial · Day ${day} of 7`;
  }

  getPlanSubLabel(): string {
    const plan = this.getPlan();
    const { day } = this.getState();
    if (plan) {
      return plan.guaranteed
        ? "Match guaranteed · advisor active"
        : `${plan.duration} · active`;
    }
    if (day >= 7) return "Trial ends today — select a plan to continue";
    return `${7 - day} days left · 2 introductions included`;
  }

  getUnreadCount(): number {
    return this.getState().notifications.filter((n) => !n.read).length;
  }

  getIntroductions(builtPercent: number): Introduction[] {
    const { intros } = this.getState();
    return matchList.map(({ id }) => {
      const threshold = introUnlockAt[id] ?? 100;
      const status = intros[id] ?? "new";
      return {
        id,
        status,
        unlocked: builtPercent >= threshold,
        unlockAt: threshold,
      };
    });
  }

  setDay(n: number): void {
    const s = this.getState();
    this.commit({ ...s, day: Math.min(7, Math.max(1, n)) });
  }

  advanceDay(): void {
    const s = this.getState();
    this.commit({ ...s, day: Math.min(7, s.day + 1) });
  }

  startTrial(): void {
    const s = this.getState();
    if (s.day === 1) {
      this.commit({ ...s, day: 1 });
    }
  }

  choosePlan(id: string): void {
    const s = this.getState();
    this.commit({ ...s, pendingPlanId: id });
  }

  confirmPlan(): void {
    const s = this.getState();
    const planId = s.pendingPlanId ?? s.planId;
    if (!planId) return;
    const plan = plans.find((p) => p.id === planId);
    this.commit({
      ...s,
      planId,
      pendingPlanId: null,
      activity: [
        {
          id: rid(),
          title: `Plan activated: ${plan?.name ?? "Vyb"}`,
          detail: plan?.guaranteed
            ? "Your match guarantee is active."
            : "Vyb will keep bringing you introductions.",
          at: Date.now(),
        },
        ...s.activity,
      ].slice(0, 20),
    });
  }

  setIntroStatus(id: string, status: IntroStatus): void {
    const s = this.getState();
    this.commit({
      ...s,
      intros: { ...s.intros, [id]: status },
    });
  }

  addFeedback(entry: Omit<FeedbackEntry, "at">): void {
    const s = this.getState();
    this.commit({
      ...s,
      feedback: [{ ...entry, at: Date.now() }, ...s.feedback],
      intros: { ...s.intros, [entry.matchId]: "reviewed" },
      activity: [
        {
          id: rid(),
          title: `Feedback shared for ${entry.name}`,
          detail: `You noted: "${entry.choice}". Vyb is refining your next introduction.`,
          at: Date.now(),
        },
        ...s.activity,
      ].slice(0, 20),
    });
  }

  logActivity(title: string, detail: string): void {
    const s = this.getState();
    this.commit({
      ...s,
      activity: [{ id: rid(), title, detail, at: Date.now() }, ...s.activity].slice(0, 20),
    });
  }

  notify(n: Omit<NotificationEntry, "id" | "at" | "read">): void {
    const s = this.getState();
    this.commit({
      ...s,
      notifications: [{ ...n, id: rid(), at: Date.now(), read: false }, ...s.notifications].slice(0, 20),
    });
  }

  markAllRead(): void {
    const s = this.getState();
    this.commit({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    });
  }

  markAnnounced(key: string): boolean {
    if (this.claimed.has(key)) return false;
    this.claimed.add(key);
    const s = this.getState();
    if (!s.announced.includes(key)) {
      this.commit({ ...s, announced: [...s.announced, key] });
    }
    return true;
  }

  markNudged(key: string): boolean {
    if (this.claimed.has(key)) return false;
    this.claimed.add(key);
    const s = this.getState();
    if (!s.chatNudges.includes(key)) {
      this.commit({ ...s, chatNudges: [...s.chatNudges, key] });
    }
    return true;
  }

  reset(): void {
    this.claimed.clear();
    this.commit({ ...EMPTY });
  }

  subscribe(listener: () => void): () => void {
    return appStorage.subscribe(KEY, listener);
  }
}

export const demoService = new DemoService();
