import { useSyncExternalStore, useMemo, useCallback } from "react";
import { journeyService, computeStats } from "../services/journeyService";
import {
  Answer,
  ChatMsg,
  JourneyState,
  JourneyStats,
  JourneyTurn,
} from "../types";
import { journeyTurns } from "../data/journeyData";

export function useJourney() {
  const state = useSyncExternalStore(
    (onStoreChange) => journeyService.subscribe(onStoreChange),
    () => journeyService.getState(),
    () => journeyService.getState(),
  );

  const stats = useMemo<JourneyStats>(
    () => computeStats(state.answers),
    [state.answers],
  );

  const nextTurn = useCallback(() => journeyService.getNextTurn(), []);
  const start = useCallback(() => journeyService.start(), []);
  const recordAnswer = useCallback(
    (
      turn: JourneyTurn | string,
      text: string,
      typed: boolean | number = false,
    ) => {
      const turnObj =
        typeof turn === "string"
          ? journeyTurns.find((t) => t.id === turn) || {
              id: turn,
              signal: "direct",
              dim: "values" as any,
            }
          : turn;
      journeyService.recordAnswer(
        turnObj as any,
        text,
        typeof typed === "number" ? typed > 0 : typed,
      );
    },
    [],
  );
  const recordSignup = useCallback(
    (turnIndex: number, text: string, typed: boolean) =>
      journeyService.recordSignup(turnIndex, text, typed),
    [],
  );
  const pushMessages = useCallback(
    (msgs: ChatMsg[]) => journeyService.pushMessages(msgs),
    [],
  );
  const setMessages = useCallback(
    (msgs: ChatMsg[]) => journeyService.setMessages(msgs),
    [],
  );
  const setPending = useCallback(
    (id: string | null) => journeyService.setPending(id),
    [],
  );
  const clearPending = useCallback(() => journeyService.clearPending(), []);
  const resetBreak = useCallback(() => journeyService.resetBreak(), []);
  const pause = useCallback(() => journeyService.pause(), []);
  const resume = useCallback(() => journeyService.resume(), []);
  const touchSession = useCallback(
    (day?: number) => journeyService.touchSession(day),
    [],
  );
  const reset = useCallback(() => journeyService.reset(), []);
  const jumpTo = useCallback(
    (fraction: number) => journeyService.jumpTo(fraction),
    [],
  );

  return {
    hydrated: true,
    state,
    stats,
    nextTurn,
    start,
    recordAnswer,
    recordSignup,
    pushMessages,
    setMessages,
    setPending,
    clearPending,
    resetBreak,
    pause,
    resume,
    touchSession,
    reset,
    jumpTo,
  };
}
