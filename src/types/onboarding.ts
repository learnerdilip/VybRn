export type AuthMethod = "phone" | "email" | "google" | "instagram";

export type PartnerPrefs = {
  ageMin?: number;
  ageMax?: number;
  city?: string;
  cities?: string[];
  relocate?: string;
  education?: string;
  career?: string;
  religion?: string;
  community?: string;
  diet?: string;
  maritalStatus?: string[];
  children?: string;
  income?: string;
};

export type OnboardingData = {
  authMethod?: AuthMethod;
  phone?: string;
  email?: string;
  otpCode?: string;
  oauthConnected?: boolean;
  firstName?: string;
  lastName?: string;
  gender?: string;
  priorities?: string[];
  dob?: { d: string; m: string; y: string };
  heightCm?: number;
  city?: string;
  religion?: string;
  casteImportance?: string;
  community?: string;
  horoscopeImportance?: string;
  birthTime?: string;
  birthPlace?: string;
  rashi?: string;
  nakshatra?: string;
  manglik?: string;
  motherTongue?: string;
  education?: string;
  profession?: string;
  income?: string;
  familyType?: string;
  diet?: string;
  partnerPrefs?: PartnerPrefs;
  connected?: string[];
  photos?: string[];
  verified?: boolean;
  trialStartedAt?: number;
};

export type VybUser = {
  firstName: string;
  name: string;
  initials: string;
  age: number | null;
  city: string;
  profession: string;
  subtitle: string;
  isFallback: boolean;
  details: { label: string; value: string }[];
  lookingFor: { label: string; value: string }[];
  accounts: { id: string; label: string; handle: string; connected: boolean }[];
  photos: string[];
  verified: boolean;
};
