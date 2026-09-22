import { useSyncExternalStore, useMemo, useCallback } from "react";
import { demoService } from "../services/demoService";
import { DemoState, FeedbackEntry, IntroStatus, NotificationEntry, Plan } from "../types";

export function useDemo() {
  const state = useSyncExternalStore(
    (onStoreChange) => demoService.subscribe(onStoreChange),
    () => demoService.getState(),
    () => demoService.getState()
  );

  const plan = useMemo<Plan | null>(() => demoService.getPlan(), [state.planId]);
  const planLabel = useMemo<string>(() => demoService.getPlanLabel(), [state.planId, state.day]);
  const planSubLabel = useMemo<string>(() => demoService.getPlanSubLabel(), [state.planId, state.day]);
  const unreadCount = useMemo<number>(() => demoService.getUnreadCount(), [state.notifications]);
  const trialOver = state.day >= 7 && !state.planId;

  const setDay = useCallback((n: number) => demoService.setDay(n), []);
  const advanceDay = useCallback(() => demoService.advanceDay(), []);
  const startTrial = useCallback(() => demoService.startTrial(), []);
  const choosePlan = useCallback((id: string) => demoService.choosePlan(id), []);
  const confirmPlan = useCallback(() => demoService.confirmPlan(), []);
  const setIntroStatus = useCallback((id: string, status: IntroStatus) => demoService.setIntroStatus(id, status), []);
  const addFeedback = useCallback((entry: Omit<FeedbackEntry, "at">) => demoService.addFeedback(entry), []);
  const logActivity = useCallback((title: string, detail: string) => demoService.logActivity(title, detail), []);
  const notify = useCallback((n: Omit<NotificationEntry, "id" | "at" | "read">) => demoService.notify(n), []);
  const markAllRead = useCallback(() => demoService.markAllRead(), []);
  const markAnnounced = useCallback((key: string) => demoService.markAnnounced(key), []);
  const markNudged = useCallback((key: string) => demoService.markNudged(key), []);
  const reset = useCallback(() => demoService.reset(), []);

  return {
    hydrated: true,
    state,
    day: state.day,
    trialOver,
    plan,
    planLabel,
    planSubLabel,
    unreadCount,
    setDay,
    advanceDay,
    startTrial,
    choosePlan,
    confirmPlan,
    setIntroStatus,
    addFeedback,
    logActivity,
    notify,
    markAllRead,
    markAnnounced,
    markNudged,
    reset,
  };
}
