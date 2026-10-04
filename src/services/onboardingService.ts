import { OnboardingData, VybUser } from "../types";
import { appStorage } from "./storage";

const KEY = "vyb-onboarding-v1";
const EMPTY: OnboardingData = { connected: [], photos: [] };

export const FALLBACK_USER = {
  firstName: "Arjun",
  name: "Arjun Mehta",
  age: 30,
  city: "Bengaluru",
  profession: "Technology",
};

export function displayName(data: OnboardingData): string {
  return data.firstName?.trim() || "there";
}

export function cmToFtIn(cm: number): string {
  const totalIn = Math.round(cm / 2.54);
  return `${Math.floor(totalIn / 12)}'${totalIn % 12}"`;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "V";
  const first = parts[0]![0]!;
  const last = parts.length > 1 ? parts[parts.length - 1]![0]! : "";
  return (first + last).toUpperCase();
}

function ageFromDob(dob?: { d: string; m: string; y: string }): number | null {
  const y = Number(dob?.y);
  if (!y || y < 1930 || y > 2020) return null;
  const now = new Date();
  const m = Number(dob?.m) || 1;
  const d = Number(dob?.d) || 1;
  let age = now.getFullYear() - y;
  const hadBirthday =
    now.getMonth() + 1 > m || (now.getMonth() + 1 === m && now.getDate() >= d);
  if (!hadBirthday) age -= 1;
  return age > 0 && age < 110 ? age : null;
}

const accountLabels: Record<string, string> = {
  google: "Google",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  facebook: "Facebook",
};

export function vybUser(data: OnboardingData): VybUser {
  const isFallback = !data.firstName;
  const firstName = data.firstName?.trim() || FALLBACK_USER.firstName;
  const name = isFallback
    ? FALLBACK_USER.name
    : [data.firstName?.trim(), data.lastName?.trim()].filter(Boolean).join(" ");
  const age = ageFromDob(data.dob) ?? (isFallback ? FALLBACK_USER.age : null);
  const city = data.city || FALLBACK_USER.city;
  const profession = data.profession || FALLBACK_USER.profession;

  const details: { label: string; value: string }[] = [
    { label: "Age", value: age ? String(age) : "Not shared yet" },
    {
      label: "Height",
      value: data.heightCm ? cmToFtIn(data.heightCm) : "5'11\"",
    },
    { label: "City", value: city === "—" ? FALLBACK_USER.city : city },
    { label: "Gender", value: data.gender || "Man" },
    { label: "Religion", value: data.religion || "Hindu" },
    { label: "Mother tongue", value: data.motherTongue || "Hindi" },
    { label: "Education", value: data.education || "Master's" },
    {
      label: "Profession",
      value: profession === "—" ? FALLBACK_USER.profession : profession,
    },
    { label: "Income", value: data.income || "₹60L–1Cr" },
    { label: "Family type", value: data.familyType || "Nuclear" },
    { label: "Diet", value: data.diet || "Vegetarian" },
    {
      label: "Caste / community",
      value: data.community || data.casteImportance || "Not important to me",
    },
    {
      label: "Horoscope / kundli",
      value: data.horoscopeImportance || "Not important to me",
    },
    {
      label: "What matters in a partner",
      value: data.priorities?.length
        ? data.priorities.join(", ")
        : "Emotional connection, Shared values, Ambition & drive",
    },
  ];

  const p = data.partnerPrefs ?? {};
  const anyOf = (v?: string[]) =>
    v && v.length ? v.join(", ") : "No preference";
  const lookingFor: { label: string; value: string }[] = [
    {
      label: "Age",
      value:
        p.ageMin && p.ageMax ? `${p.ageMin}–${p.ageMax} years` : "27–34 years",
    },
    { label: "Cities", value: anyOf(p.cities) },
    { label: "Moving", value: p.relocate || "Only my city" },
    { label: "Education", value: p.education || "No preference" },
    { label: "Career & ambition", value: p.career || "No preference" },
    { label: "Religion", value: p.religion || "Same as mine" },
    { label: "Community", value: p.community || "No preference" },
    { label: "Diet", value: p.diet || "No preference" },
    {
      label: "Marital status",
      value: anyOf(p.maritalStatus ?? ["Never married"]),
    },
    { label: "Children", value: p.children || "Open either way" },
    { label: "Earning", value: p.income || "No preference" },
  ];

  const connected =
    data.connected ?? (isFallback ? ["instagram", "linkedin"] : []);
  const accounts = ["instagram", "linkedin", "google", "facebook"].map(
    (id) => ({
      id,
      label: accountLabels[id]!,
      handle: connected.includes(id)
        ? id === "linkedin"
          ? name
          : `@${firstName.toLowerCase()}`
        : "Not connected",
      connected: connected.includes(id),
    }),
  );

  return {
    firstName,
    name,
    initials: initialsOf(name),
    age,
    city,
    profession,
    subtitle: [
      age ? String(age) : null,
      city !== "—" ? city : null,
      profession !== "—" ? profession : null,
    ]
      .filter(Boolean)
      .join(" · "),
    isFallback,
    details,
    lookingFor,
    accounts,
    photos: data.photos ?? [],
    verified: data.verified ?? isFallback,
  };
}

class OnboardingService {
  private data: OnboardingData = EMPTY;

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
        this.data = { ...EMPTY, ...JSON.parse(raw) };
      } catch {
        this.data = EMPTY;
      }
    } else {
      this.data = EMPTY;
    }
  }

  getData(): OnboardingData {
    return this.data;
  }

  updateData(patch: Partial<OnboardingData>): OnboardingData {
    const next = { ...this.data, ...patch };
    this.data = next;
    appStorage.setItem(KEY, JSON.stringify(next));
    return next;
  }

  /** Persist the current onboarding step so the user can resume after closing the app. */
  saveStep(step: string): void {
    appStorage.setItem("vyb-onboarding-step", step);
  }

  /** Return the last saved step, or null if none. */
  getSavedStep(): string | null {
    return appStorage.getItem("vyb-onboarding-step");
  }

  /** Clear the saved step (called when onboarding completes). */
  clearSavedStep(): void {
    appStorage.setItem("vyb-onboarding-step", "");
  }

  resetData(): void {
    this.data = { ...EMPTY };
    appStorage.setItem(KEY, JSON.stringify(EMPTY));
    this.clearSavedStep();
  }

  subscribe(listener: () => void): () => void {
    return appStorage.subscribe(KEY, listener);
  }
}

export const onboardingService = new OnboardingService();
