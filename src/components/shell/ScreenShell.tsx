import React from "react";
import { View, StyleSheet, ViewStyle, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../theme/colors";

type ScreenShellProps = {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  backgroundColor?: string;
  hasTabBar?: boolean;
  edges?: ("top" | "bottom" | "left" | "right")[];
};

export function ScreenShell({
  children,
  scrollable = false,
  style,
  contentContainerStyle,
  backgroundColor = colors.background,
  hasTabBar = false,
  edges = ["top", "bottom"],
}: ScreenShellProps) {
  const insets = useSafeAreaInsets();

  const topInset = edges.includes("top") ? insets.top : 0;
  const bottomInset = edges.includes("bottom") ? insets.bottom : 0;
  // If tab bar is present, tab bar handles bottom inset
  const bottomPadding = hasTabBar ? 70 : bottomInset;

  if (scrollable) {
    return (
      <View style={[styles.container, { backgroundColor }, style]}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={[
            {
              paddingTop: topInset,
              paddingBottom: bottomPadding,
            },
            contentContainerStyle,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor,
          paddingTop: topInset,
          paddingBottom: bottomPadding,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
