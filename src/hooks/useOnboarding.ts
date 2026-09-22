import { useSyncExternalStore, useMemo } from "react";
import { onboardingService, vybUser } from "../services/onboardingService";
import { OnboardingData, VybUser } from "../types";

export function useOnboarding() {
  const data = useSyncExternalStore(
    (onStoreChange) => onboardingService.subscribe(onStoreChange),
    () => onboardingService.getData(),
    () => onboardingService.getData()
  );

  const user = useMemo<VybUser>(() => vybUser(data), [data]);

  return {
    data,
    user,
    updateData: (patch: Partial<OnboardingData>) => onboardingService.updateData(patch),
    set: (patch: Partial<OnboardingData>) => onboardingService.updateData(patch),
    resetData: () => onboardingService.resetData(),
    reset: () => onboardingService.resetData(),
  };
}
