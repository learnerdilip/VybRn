import React from "react";
import { Text, StyleSheet, Pressable, ViewStyle, TextStyle } from "react-native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { layout } from "../../theme/layout";

type PillButtonVariant = "coral" | "white" | "ink" | "ghost";

type PillButtonProps = {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: PillButtonVariant;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
};

export function PillButton({
  children,
  onPress,
  variant = "coral",
  disabled = false,
  style,
  textStyle,
}: PillButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {typeof children === "string" ? (
        <Text style={[styles.textBase, styles[`${variant}Text` as const], textStyle]}>
          {children}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: "100%",
    borderRadius: layout.radii.full,
    paddingVertical: 15,
    paddingHorizontal: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  coral: {
    backgroundColor: colors.coral,
    ...layout.shadows.coral,
  },
  white: {
    backgroundColor: colors.white,
    ...layout.shadows.soft,
  },
  ink: {
    backgroundColor: colors.ink,
  },
  ghost: {
    backgroundColor: colors.surface,
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  textBase: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    textAlign: "center",
  },
  coralText: {
    color: colors.white,
  },
  whiteText: {
    color: colors.coral,
  },
  inkText: {
    color: colors.white,
  },
  ghostText: {
    color: colors.ink,
  },
});
