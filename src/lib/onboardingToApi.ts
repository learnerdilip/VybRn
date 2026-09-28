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
