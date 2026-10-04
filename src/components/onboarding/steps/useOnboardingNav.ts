import { useState } from "react";
import { OnboardingData } from "@/types/onboarding";
import { STEPS, Step, isSkipped } from "./types";
import { onboardingService } from "@/services/onboardingService";

// Auth steps always re-show on cold start (JWT check handles skipping them)
const AUTH_STEPS = new Set<Step>(["login", "phone", "email", "otp", "oauth"]);

export function useOnboardingNav(
  data: OnboardingData,
  set: (patch: Partial<OnboardingData>) => void,
) {
  const [step, setStep] = useState<Step>(() => {
    const saved = onboardingService.getSavedStep() as Step | null;
    if (
      saved &&
      STEPS.includes(saved as Step) &&
      !AUTH_STEPS.has(saved as Step)
    ) {
      return saved;
    }
    return "login";
  });

  const persistStep = (s: Step) => {
    setStep(s);
    onboardingService.saveStep(s);
  };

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
      persistStep(target);
    }
  };

  const next = (patch?: Partial<OnboardingData>) => {
    if (patch) set(patch);
    go(1, patch);
  };

  const back = () => go(-1);

  const jump = (target: Step) => {
    persistStep(target);
  };

  return {
    step,
    setStep: persistStep,
    visibleSteps,
    currentIndex,
    progressPercent,
    go,
    next,
    back,
    jump,
  };
}
