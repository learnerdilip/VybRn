import { useOnboarding } from "./useOnboarding";
import { VybUser, OnboardingData } from "../types";

export function useVybUser(): VybUser & {
  user: VybUser;
  data: OnboardingData;
  updateData: (patch: Partial<OnboardingData>) => OnboardingData;
} {
  const { user, data, updateData } = useOnboarding();
  return Object.assign({}, user, { user, data, updateData });
}
