import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

type OnboardingHeaderProps = {
  percent: number;
  onBack?: () => void;
  dark?: boolean;
  step?: string;
};

export function OnboardingHeader({
  percent,
  onBack,
  dark = false,
  step,
}: OnboardingHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={({ pressed }) => [
              styles.backButton,
              dark ? styles.backDark : styles.backLight,
              pressed && { opacity: 0.7 },
            ]}
          >
            <ChevronLeft size={20} color={dark ? colors.white : colors.ink} />
          </Pressable>
        ) : (
          <View style={styles.spacer} />
        )}

        {step ? (
          <Text style={[styles.stepText, dark ? styles.stepDark : styles.stepLight]}>
            {step}
          </Text>
        ) : null}

        <View style={styles.spacer} />
      </View>

      <View style={[styles.progressTrack, dark ? styles.trackDark : styles.trackLight]}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.max(4, Math.min(100, percent))}%` },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  topRow: {
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  backLight: {
    backgroundColor: colors.surface,
  },
  backDark: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },
  spacer: {
    width: 36,
  },
  stepText: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    letterSpacing: 1.2,
  },
  stepLight: {
    color: colors.mutedForeground,
  },
  stepDark: {
    color: "rgba(255, 255, 255, 0.6)",
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    marginTop: 10,
    overflow: "hidden",
  },
  trackLight: {
    backgroundColor: colors.muted,
  },
  trackDark: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: colors.sun,
  },
});
