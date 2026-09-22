import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";

type TopBarProps = {
  title?: string;
  backTo?: string;
  onBack?: () => void;
  showBack?: boolean;
  right?: React.ReactNode;
  variant?: "light" | "transparent";
};

export function TopBar({
  title,
  backTo,
  onBack,
  showBack,
  right,
  variant = "light",
}: TopBarProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (backTo) {
      router.navigate(backTo as any);
    } else {
      router.back();
    }
  };

  const isBackVisible = showBack !== undefined ? showBack : Boolean(backTo || onBack);
  const isLight = variant === "light";

  return (
    <View style={[styles.container, isLight ? styles.lightContainer : styles.transparentContainer]}>
      <View style={styles.leftSlot}>
        {isBackVisible ? (
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={({ pressed }) => [
              styles.backButton,
              isLight ? styles.backButtonLight : styles.backButtonTransparent,
              pressed && { opacity: 0.75 },
            ]}
          >
            <ChevronLeft size={20} color={isLight ? colors.ink : colors.white} strokeWidth={2.4} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.centerSlot}>
        {title ? (
          <Text
            numberOfLines={1}
            style={[styles.title, isLight ? styles.titleLight : styles.titleTransparent]}
          >
            {title}
          </Text>
        ) : null}
      </View>

      <View style={styles.rightSlot}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    zIndex: 20,
  },
  lightContainer: {
    backgroundColor: colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  transparentContainer: {
    backgroundColor: "transparent",
  },
  leftSlot: {
    width: 40,
    alignItems: "flex-start",
  },
  centerSlot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  rightSlot: {
    minWidth: 40,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonLight: {
    backgroundColor: colors.surface,
  },
  backButtonTransparent: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  title: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
  },
  titleLight: {
    color: colors.ink,
  },
  titleTransparent: {
    color: colors.white,
  },
});
