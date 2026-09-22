import { useState } from "react";
import { OnboardingData } from "@/types/onboarding";
import { STEPS, Step, isSkipped } from "./types";

export function useOnboardingNav(
  data: OnboardingData,
  set: (patch: Partial<OnboardingData>) => void,
) {
  const [step, setStep] = useState<Step>("login");

  const visibleSteps = STEPS.filter((s) => !isSkipped(data, s));
  const currentIndex = Math.max(0, visibleSteps.indexOf(step));
  const progressPercent = Math.round(
    ((currentIndex + 1) / visibleSteps.length) * 100,
  );

  const go = (delta: number, patch?: Partial<OnboardingData>) => {
    const updated = { ...data, ...patch };
    const vis = STEPS.filter((s) => !isSkipped(updated, s));
    const at = Math.max(0, vis.indexOf(step));
    const target = vis[at + delta];
    if (target) {
      setStep(target);
    }
  };

  const next = (patch?: Partial<OnboardingData>) => {
    if (patch) set(patch);
    go(1, patch);
  };

  const back = () => go(-1);

  const jump = (target: Step) => {
    setStep(target);
  };

  return {
    step,
    setStep,
    visibleSteps,
    currentIndex,
    progressPercent,
    go,
    next,
    back,
    jump,
  };
}
