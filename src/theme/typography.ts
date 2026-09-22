import { TextStyle } from "react-native";

export const typography = {
  sizes: {
    xs: 11,
    sm: 12.5,
    base: 14,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    display: 28,
    hero: 32,
  },
  weights: {
    regular: "400" as TextStyle["fontWeight"],
    medium: "500" as TextStyle["fontWeight"],
    semibold: "600" as TextStyle["fontWeight"],
    bold: "700" as TextStyle["fontWeight"],
    extrabold: "800" as TextStyle["fontWeight"],
    black: "900" as TextStyle["fontWeight"],
  },
  lineHeights: {
    tight: 1.15,
    snug: 1.3,
    relaxed: 1.5,
  },
};
