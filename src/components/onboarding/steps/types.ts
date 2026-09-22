import { useRouter } from "expo-router";
import { OnboardingData, PartnerPrefs } from "@/types/onboarding";

export const STEPS = [
  "login",
  "phone",
  "email",
  "otp",
  "oauth",
  "name",
  "gender",
  "priorities",
  "dob",
  "height",
  "city",
  "religion",
  "caste",
  "community",
  "horoscope",
  "birthDetails",
  "motherTongue",
  "education",
  "profession",
  "income",
  "familyType",
  "diet",
  "prefsIntro",
  "prefAge",
  "prefCity",
  "prefEducation",
  "prefCareer",
  "prefReligion",
  "prefCommunity",
  "prefDiet",
  "prefMarital",
  "prefChildren",
  "prefIncome",
  "connect",
  "basicsDone",
  "photos",
  "verifyIntro",
  "verifyScan",
  "verifyDone",
  "feedIntro",
] as const;

export type Step = (typeof STEPS)[number];

export function isSkipped(data: OnboardingData, s: Step): boolean {
  const m = data.authMethod;
  if (s === "phone") return m !== "phone";
  if (s === "email") return m !== "email";
  if (s === "otp") return m !== "phone" && m !== "email";
  if (s === "oauth") return m !== "google" && m !== "instagram";
  if (s === "community")
    return data.casteImportance === "No, not important to me";
  if (s === "birthDetails")
    return data.horoscopeImportance === "No, not important";
  return false;
}

export function stageLabel(step: Step): string {
  if (["phone", "email", "otp", "oauth"].includes(step)) return "Sign up";
  if (step.startsWith("pref")) return "Your must-haves";
  if (["photos"].includes(step)) return "Photos";
  if (["verifyIntro", "verifyScan", "verifyDone"].includes(step))
    return "Verification";
  if (["feedIntro"].includes(step)) return "Your Vyb";
  return "Your basics";
}

export function isDarkStep(step: Step): boolean {
  return step === "oauth" || step === "verifyScan";
}

export interface StepProps {
  step: Step;
  data: OnboardingData;
  set: (patch: Partial<OnboardingData>) => void;
  next: (patch?: Partial<OnboardingData>) => void;
  jump: (step: Step) => void;
  router: ReturnType<typeof useRouter>;
}
