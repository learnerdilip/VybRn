import { ViewStyle } from "react-native";
import { colors } from "./colors";

export const layout = {
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    base: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
  },
  radii: {
    sm: 12,
    md: 16,
    lg: 20,
    xl: 26,
    xxl: 32,
    full: 9999,
  },
  shadows: {
    soft: {
      shadowColor: colors.ink,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 14,
      elevation: 3,
    } as ViewStyle,
    coral: {
      shadowColor: colors.coral,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.28,
      shadowRadius: 16,
      elevation: 6,
    } as ViewStyle,
    violet: {
      shadowColor: colors.violet,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 16,
      elevation: 6,
    } as ViewStyle,
  },
};
