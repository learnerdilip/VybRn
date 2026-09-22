export const genderOptions = ["Woman", "Man", "Non-binary"];

export const cityOptions = [
  "Mumbai",
  "Delhi NCR",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Pune",
  "Kolkata",
  "Ahmedabad",
  "Jaipur",
  "Chandigarh",
  "Kochi",
  "Indore",
  "Lucknow",
  "Outside India",
];

export const religionOptions = [
  "Hindu",
  "Muslim",
  "Christian",
  "Sikh",
  "Jain",
  "Buddhist",
  "Parsi",
  "Spiritual, not religious",
  "Prefer not to say",
];

export const casteImportanceOptions = [
  "Yes, it matters",
  "Only somewhat",
  "No, not important to me",
];

export const communityOptions = [
  "Brahmin",
  "Rajput",
  "Maratha",
  "Agarwal",
  "Nair",
  "Reddy",
  "Kamma",
  "Iyer",
  "Khatri",
  "Jat",
  "Kayastha",
  "Sindhi",
  "Ezhava",
  "Prefer not to say",
];

export const horoscopeImportanceOptions = ["Yes, it matters", "Only somewhat", "No, not important"];

export const rashiOptions = [
  "Mesh (Aries)",
  "Vrishabh (Taurus)",
  "Mithun (Gemini)",
  "Kark (Cancer)",
  "Simha (Leo)",
  "Kanya (Virgo)",
  "Tula (Libra)",
  "Vrishchik (Scorpio)",
  "Dhanu (Sagittarius)",
  "Makar (Capricorn)",
  "Kumbh (Aquarius)",
  "Meen (Pisces)",
];

export const nakshatraOptions = [
  "Ashwini",
  "Bharani",
  "Krittika",
  "Rohini",
  "Mrigashira",
  "Ardra",
  "Punarvasu",
  "Pushya",
  "Ashlesha",
  "Other",
];

export const manglikOptions = ["Yes", "No", "Don't know / Non-manglik"];

export const motherTongueOptions = [
  "Hindi",
  "Tamil",
  "Telugu",
  "Bengali",
  "Marathi",
  "Punjabi",
  "Malayalam",
  "Kannada",
  "Gujarati",
  "Urdu",
  "Odia",
  "English",
  "Other",
];

export const educationOptions = [
  "High school",
  "Bachelor's",
  "Master's",
  "Doctorate",
  "Other",
];

export const incomeOptions = [
  "Under ₹15L",
  "₹15–30L",
  "₹30–60L",
  "₹60L–1Cr",
  "Over ₹1Cr",
  "Prefer not to say",
];

export const familyTypeOptions = ["Nuclear", "Joint"];

export const dietOptions = ["Vegetarian", "Non-vegetarian", "Vegan", "Eggetarian", "Jain"];

export const samplePhotos = [
  { id: "p1", label: "Rooftop, Bandra", tint: "coral" as const },
  { id: "p2", label: "Trek, Coorg", tint: "violet" as const },
  { id: "p3", label: "Office headshot", tint: "sun" as const },
  { id: "p4", label: "Cousin's mehendi", tint: "coral" as const },
  { id: "p5", label: "Sunday cycling", tint: "violet" as const },
  { id: "p6", label: "Lisbon trip", tint: "sun" as const },
  { id: "p7", label: "With my dog", tint: "coral" as const },
  { id: "p8", label: "Diwali at home", tint: "violet" as const },
];

export type PhotoTint = "coral" | "violet" | "sun";

export const providerCopy: Record<
  "google" | "instagram" | "linkedin",
  { name: string; blurb: string }
> = {
  google: { name: "Google", blurb: "Vyb wants to access your basic profile info" },
  instagram: { name: "Instagram", blurb: "Vyb wants to access your profile and photos" },
  linkedin: { name: "LinkedIn", blurb: "Vyb wants to access your work and education info" },
};

export const NO_PREFERENCE = "No preference";

export const prefRelocateOptions = [
  "Only my city",
  "Open to moving within India",
  "Open to moving anywhere",
];

export const prefEducationOptions = [
  "Bachelor's or above",
  "Master's or above",
  "Doctorate",
  NO_PREFERENCE,
];

export const prefCareerOptions = [
  "Yes, ambition matters to me",
  "Only that they're settled",
  NO_PREFERENCE,
];

export const prefReligionOptions = ["Same as mine", ...religionOptions.slice(0, 7), NO_PREFERENCE];

export const prefCommunityOptions = ["Same as mine", ...communityOptions.slice(0, 12), NO_PREFERENCE];

export const prefDietOptions = ["Vegetarian", "Non-vegetarian", "Vegan", "Eggetarian", "Jain", NO_PREFERENCE];

export const prefMaritalOptions = ["Never married", "Divorced", "Widowed", "Annulled"];

export const prefChildrenOptions = [
  "I want children",
  "I don't want children",
  "Open either way",
  "They can already have children",
];

export const prefIncomeOptions = [
  "Similar to mine",
  "Higher than mine",
  "Earning independently",
  NO_PREFERENCE,
];

export const partnerPriorityOptions = [
  "Emotional connection",
  "Shared values",
  "Income & stability",
  "Appearance",
  "Lifestyle & habits",
  "Family background",
  "Education & career",
  "Faith & traditions",
  "Wanting children",
  "City & mobility",
  "Sense of humour",
  "Ambition & drive",
];
