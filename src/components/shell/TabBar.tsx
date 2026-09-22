import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { usePathname, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Home, Heart, MessageCircle, User } from "lucide-react-native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { useDemo } from "../../hooks/useDemo";

export const tabRoutes = [
  "/home",
  "/matches",
  "/chat",
  "/profile",
  "/reveal",
  "/notifications",
  "/settings",
  "/edit-details",
  "/pricing",
] as const;

export function showsTabBar(pathname: string): boolean {
  if (!pathname) return false;
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return (tabRoutes as readonly string[]).includes(path) || path.startsWith("/match");
}

const tabs = [
  { route: "/home" as const, label: "Home", Icon: Home },
  { route: "/matches" as const, label: "Matches", Icon: Heart },
  { route: "/chat" as const, label: "Vyb Chat", Icon: MessageCircle },
  { route: "/profile" as const, label: "Profile", Icon: User },
];

export function TabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { unreadCount } = useDemo();

  if (!showsTabBar(pathname)) {
    return null;
  }

  const isTabActive = (route: string) => {
    if (route === "/home") return pathname === "/home" || pathname === "/";
    return pathname.startsWith(route);
  };

  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.tabContainer}>
        {tabs.map(({ route, label, Icon }) => {
          const active = isTabActive(route);
          const isChat = route === "/chat";

          return (
            <Pressable
              key={route}
              onPress={() => router.navigate(route as any)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={styles.tabItem}
            >
              <View style={styles.iconWrapper}>
                <Icon
                  size={22}
                  color={active ? colors.coral : colors.mutedForeground}
                  strokeWidth={active ? 2.4 : 2}
                />
                {isChat && unreadCount > 0 ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{unreadCount}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={[styles.label, active ? styles.activeLabel : styles.inactiveLabel]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: 8,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 30,
  },
  tabContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4,
  },
  iconWrapper: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 10,
    fontWeight: typography.weights.semibold,
    marginTop: 4,
  },
  activeLabel: {
    color: colors.coral,
    fontWeight: typography.weights.bold,
  },
  inactiveLabel: {
    color: colors.mutedForeground,
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -8,
    backgroundColor: colors.coral,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  badgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: typography.weights.extrabold,
  },
});
