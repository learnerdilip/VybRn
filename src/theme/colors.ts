export const colors = {
  coral: "#FF4D6D",
  coralDeep: "#E63354",
  coralSoft: "#FFF0F3",
  sun: "#FFC94D",
  sunSoft: "#FFF9E6",
  violet: "#8B5CF6",
  violetDeep: "#6D3FF0",
  violetSoft: "#F3EEFF",
  surface: "#FFF8F3",
  ink: "#241623",
  foreground: "#241623",
  mutedForeground: "#8B7E8A",
  textMuted: "#8B7E8A",
  secondary: "#F5EFF2",
  background: "#FFFFFF",
  card: "#FFFFFF",
  border: "#F0E8ED",
  muted: "#F5EFF2",
  white: "#FFFFFF",
  black: "#000000",
  backdrop: "#F4EEF1",
  gradientVyb: ["#FF4D6D", "#F0577F", "#8B5CF6"] as const,
  gradientVybLocations: [0, 0.45, 1] as const,
};

export const gradients = {
  vyb: ["#FF4D6D", "#F0577F", "#8B5CF6"] as const,
};

export type ColorToken = keyof typeof colors;
