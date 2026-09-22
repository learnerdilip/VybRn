import { useMemo } from "react";
import { useJourney } from "./useJourney";
import { useDemo } from "./useDemo";
import { demoService, introStatusLabel } from "../services/demoService";
import { Introduction } from "../types";

export { introStatusLabel };

export function useIntroductions() {
  const { stats } = useJourney();
  const { state } = useDemo();

  const list = useMemo<Introduction[]>(() => {
    return demoService.getIntroductions(stats.built);
  }, [stats.built, state.intros]);

  const unlocked = useMemo(() => list.filter((i) => i.unlocked), [list]);

  return {
    list,
    unlocked,
    count: unlocked.length,
  };
}
