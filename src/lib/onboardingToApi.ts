/**
 * Pure mappers: OnboardingData → API request shapes.
 *
 * Kept isolated from React so they can be unit-tested independently.
 * Each function returns only the fields that have values — undefined
 * fields are omitted so we never send null over a missing optional.
 */

import { OnboardingData, PartnerPrefs } from "../types/onboarding";
import type {
  UpdateProfileRequest,
  UpdatePreferencesRequest,
  UserProfileResponseData,
} from "../services/api";

/**
 * Maps the personal basics portion of OnboardingData to the PATCH /users/me body.
 * Only populates fields that are actually set.
 */
export function toUpdateProfileRequest(
  data: OnboardingData,
): UpdateProfileRequest {
  const req: UpdateProfileRequest = {};

  if (data.firstName != null) req.firstName = data.firstName;
  if (data.lastName != null) req.lastName = data.lastName;
  if (data.gender != null) req.gender = data.gender;
  if (data.city != null) req.city = data.city;
  if (data.religion != null) req.religion = data.religion;
  if (data.community != null) req.community = data.community;
  if (data.casteImportance != null) req.casteImportance = data.casteImportance;
  if (data.horoscopeImportance != null)
    req.horoscopeImportance = data.horoscopeImportance;
  if (data.birthTime != null) req.birthTime = data.birthTime;
  if (data.birthPlace != null) req.birthPlace = data.birthPlace;
  if (data.motherTongue != null) req.motherTongue = data.motherTongue;
  if (data.education != null) req.education = data.education;
  if (data.profession != null) req.profession = data.profession;
  if (data.income != null) req.income = data.income;
  if (data.familyType != null) req.familyType = data.familyType;
  if (data.diet != null) req.diet = data.diet;
  if (data.heightCm != null) req.heightCm = data.heightCm;
  if (data.priorities != null) req.priorities = data.priorities;

  // Date of birth: combine d/m/y into ISO date string (YYYY-MM-DD)
  if (data.dob?.y && data.dob?.m && data.dob?.d) {
    const y = data.dob.y.padStart(4, "0");
    const m = data.dob.m.padStart(2, "0");
    const d = data.dob.d.padStart(2, "0");
    req.dob = `${y}-${m}-${d}`;
  }

  return req;
}

/**
 * Maps the partnerPrefs portion of OnboardingData to the PATCH /users/me/preferences body.
 */
export function toUpdatePreferencesRequest(
  prefs: PartnerPrefs,
): UpdatePreferencesRequest {
  const req: UpdatePreferencesRequest = {};

  if (prefs.ageMin != null) req.ageMin = prefs.ageMin;
  if (prefs.ageMax != null) req.ageMax = prefs.ageMax;
  if (prefs.cities != null) req.cities = prefs.cities;
  if (prefs.relocate != null) req.relocate = prefs.relocate;
  if (prefs.education != null) req.education = prefs.education;
  if (prefs.career != null) req.career = prefs.career;
  if (prefs.religion != null) req.religion = prefs.religion;
  if (prefs.community != null) req.community = prefs.community;
  if (prefs.diet != null) req.diet = prefs.diet;
  if (prefs.maritalStatus != null) req.maritalStatus = prefs.maritalStatus;
  if (prefs.children != null) req.children = prefs.children;
  if (prefs.income != null) req.income = prefs.income;

  return req;
}

/**
 * Maps a UserProfileResponseData from GET /api/v1/users/me back into
 * the local OnboardingData structure so an existing user's data is
 * restored completely into local storage.
 */
export function toOnboardingDataFromProfile(
  profile: UserProfileResponseData,
): Partial<OnboardingData> {
  const patch: Partial<OnboardingData> = {};

  if (profile.firstName) patch.firstName = profile.firstName;
  if (profile.lastName) patch.lastName = profile.lastName;
  if (profile.city && profile.city !== "—") patch.city = profile.city;
  if (profile.profession && profile.profession !== "—")
    patch.profession = profile.profession;
  if (profile.verified != null) patch.verified = profile.verified;
  if (profile.photos && profile.photos.length > 0)
    patch.photos = profile.photos;

  const raw = profile as Record<string, any>;
  if (raw.gender) patch.gender = raw.gender;
  if (raw.religion) patch.religion = raw.religion;
  if (raw.community) patch.community = raw.community;
  if (raw.casteImportance) patch.casteImportance = raw.casteImportance;
  if (raw.horoscopeImportance)
    patch.horoscopeImportance = raw.horoscopeImportance;
  if (raw.birthTime) patch.birthTime = raw.birthTime;
  if (raw.birthPlace) patch.birthPlace = raw.birthPlace;
  if (raw.motherTongue) patch.motherTongue = raw.motherTongue;
  if (raw.education) patch.education = raw.education;
  if (raw.income) patch.income = raw.income;
  if (raw.familyType) patch.familyType = raw.familyType;
  if (raw.diet) patch.diet = raw.diet;
  if (raw.heightCm) patch.heightCm = raw.heightCm;
  if (raw.priorities) patch.priorities = raw.priorities;

  if (raw.dob) {
    const parts = String(raw.dob).split("-");
    if (parts.length === 3) {
      patch.dob = {
        y: parts[0],
        m: String(parseInt(parts[1], 10)),
        d: String(parseInt(parts[2], 10)),
      };
    }
  }

  // Parse details array: [{ label: string, value: string }]
  if (Array.isArray(profile.details)) {
    for (const item of profile.details) {
      const l = item.label.toLowerCase();
      const v = item.value;
      if (!v || v === "Not shared yet" || v === "Not important to me") continue;

      if (l.includes("gender") && !patch.gender) patch.gender = v;
      if (l.includes("religion") && !patch.religion) patch.religion = v;
      if (l.includes("mother tongue") && !patch.motherTongue)
        patch.motherTongue = v;
      if (l.includes("education") && !patch.education) patch.education = v;
      if (l.includes("income") && !patch.income) patch.income = v;
      if (l.includes("family") && !patch.familyType) patch.familyType = v;
      if (l.includes("diet") && !patch.diet) patch.diet = v;
      if ((l.includes("caste") || l.includes("community")) && !patch.community)
        patch.community = v;
      if (l.includes("horoscope") && !patch.horoscopeImportance)
        patch.horoscopeImportance = v;
      if (l.includes("height") && !patch.heightCm) {
        const match = v.match(/(\d+)'\s*(\d+)/);
        if (match) {
          const feet = parseInt(match[1], 10);
          const inches = parseInt(match[2], 10);
          patch.heightCm = Math.round((feet * 12 + inches) * 2.54);
        }
      }
      if (l.includes("what matters") && !patch.priorities) {
        patch.priorities = v.split(",").map((s: string) => s.trim());
      }
    }
  }

  // Parse partner preferences
  const prefs: PartnerPrefs = { ...(raw.partnerPrefs ?? {}) };
  if (Array.isArray(profile.lookingFor)) {
    for (const item of profile.lookingFor) {
      const l = item.label.toLowerCase();
      const v = item.value;
      if (!v || v === "No preference") continue;

      if (l.includes("age") && prefs.ageMin == null && prefs.ageMax == null) {
        const match = v.match(/(\d+)\s*[-–]\s*(\d+)/);
        if (match) {
          prefs.ageMin = parseInt(match[1], 10);
          prefs.ageMax = parseInt(match[2], 10);
        }
      }
      if (l.includes("cit") && !prefs.cities) {
        prefs.cities = v.split(",").map((s: string) => s.trim());
      }
      if (l.includes("moving") && !prefs.relocate) prefs.relocate = v;
      if (l.includes("education") && !prefs.education) prefs.education = v;
      if (l.includes("career") && !prefs.career) prefs.career = v;
      if (l.includes("religion") && !prefs.religion) prefs.religion = v;
      if (l.includes("community") && !prefs.community) prefs.community = v;
      if (l.includes("diet") && !prefs.diet) prefs.diet = v;
      if (l.includes("marital") && !prefs.maritalStatus) {
        prefs.maritalStatus = v.split(",").map((s: string) => s.trim());
      }
      if (l.includes("children") && !prefs.children) prefs.children = v;
      if (l.includes("earning") && !prefs.income) prefs.income = v;
    }
  }

  if (Object.keys(prefs).length > 0) {
    patch.partnerPrefs = prefs;
  }

  if (Array.isArray(profile.accounts)) {
    patch.connected = profile.accounts
      .filter((a) => a && a.connected)
      .map((a) => a.id);
  }

  return patch;
}
