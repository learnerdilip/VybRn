import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Modal } from "react-native";
import { useRouter, usePathname } from "expo-router";
import { Wrench, X } from "lucide-react-native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { layout } from "../../theme/layout";
import { useJourney } from "../../hooks/useJourney";
import { useDemo } from "../../hooks/useDemo";

const devLinks = [
  { route: "/", label: "Splash + welcome" },
  { route: "/onboarding", label: "Onboarding (sign-up)" },
  { route: "/reveal", label: "Your Vyb reveal" },
  { route: "/trial", label: "Trial starts now" },
  { route: "/match/1", label: "Match · Ananya (92%)" },
  { route: "/match/2", label: "Match · Ishita (88%)" },
  { route: "/paywall", label: "Paywall (end of trial)" },
  { route: "/checkout", label: "Checkout (mock payment)" },
  { route: "/home", label: "Home tab" },
  { route: "/matches", label: "Matches tab" },
  { route: "/chat", label: "Vyb Chat tab" },
  { route: "/profile", label: "Profile tab" },
  { route: "/notifications", label: "Notifications" },
  { route: "/settings", label: "Settings" },
  { route: "/edit-details", label: "Edit my details" },
  { route: "/pricing", label: "Pricing" },
  { route: "/web", label: "Website preview" },
];

export function DevMenu() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const journey = useJourney();
  const demo = useDemo();

  const jumps = [
    { label: "Reset Vyb (0% built)", run: () => journey.reset() },
    { label: "Jump: after sign-up (~14%)", run: () => journey.jumpTo(0) },
    { label: "Jump: 60% built", run: () => journey.jumpTo(0.55) },
    { label: "Jump: fully built", run: () => journey.jumpTo(1) },
    { label: "Trial: next day", run: () => demo.advanceDay() },
    { label: "Trial: jump to day 7", run: () => demo.setDay(7) },
    { label: "Trial: back to day 1", run: () => demo.setDay(1) },
    { label: "Clear plan, intros & activity", run: () => demo.reset() },
  ];

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Developer Menu"
        style={({ pressed }) => [styles.floatingButton, pressed && { opacity: 0.8 }]}
      >
        <Wrench size={18} color={colors.white} strokeWidth={2.4} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.menuPanel}>
            <View style={styles.menuHeader}>
              <Text style={styles.headerTitle}>DEMO JUMP MENU</Text>
              <Pressable onPress={() => setOpen(false)} style={styles.closeButton}>
                <X size={18} color={colors.white} />
              </Pressable>
            </View>

            <Text style={styles.statusText}>
              Your Vyb · {journey.stats.built}% built · Day {demo.day} · {demo.planLabel}
            </Text>

            <ScrollView style={styles.scrollList} showsVerticalScrollIndicator={false}>
              <Text style={styles.sectionHeader}>QUICK JUMPS</Text>
              {jumps.map((j) => (
                <Pressable
                  key={j.label}
                  onPress={() => {
                    j.run();
                    setOpen(false);
                  }}
                  style={({ pressed }) => [styles.jumpItem, pressed && styles.itemPressed]}
                >
                  <Text style={styles.jumpLabel}>{j.label}</Text>
                </Pressable>
              ))}

              <Text style={[styles.sectionHeader, { marginTop: 16 }]}>SCREENS</Text>
              {devLinks.map((l) => (
                <Pressable
                  key={l.route}
                  onPress={() => {
                    setOpen(false);
                    router.navigate(l.route as any);
                  }}
                  style={({ pressed }) => [
                    styles.routeItem,
                    pathname === l.route && styles.activeRouteItem,
                    pressed && styles.itemPressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.routeLabel,
                      pathname === l.route && styles.activeRouteLabel,
                    ]}
                  >
                    {l.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  floatingButton: {
    position: "absolute",
    bottom: 84,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(36, 22, 35, 0.88)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 40,
    ...layout.shadows.soft,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  menuPanel: {
    width: "100%",
    maxHeight: "80%",
    backgroundColor: "rgba(36, 22, 35, 0.96)",
    borderRadius: layout.radii.xl,
    padding: 16,
    ...layout.shadows.soft,
  },
  menuHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 11,
    fontWeight: typography.weights.extrabold,
    letterSpacing: 1.5,
    color: "rgba(255, 255, 255, 0.6)",
  },
  closeButton: {
    padding: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: typography.weights.bold,
    color: colors.sun,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(255, 255, 255, 0.15)",
    marginBottom: 8,
  },
  scrollList: {
    maxHeight: 380,
  },
  sectionHeader: {
    fontSize: 10,
    fontWeight: typography.weights.extrabold,
    letterSpacing: 1.2,
    color: "rgba(255, 255, 255, 0.4)",
    marginVertical: 6,
  },
  jumpItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: layout.radii.sm,
  },
  jumpLabel: {
    color: colors.sun,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  routeItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: layout.radii.sm,
  },
  activeRouteItem: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },
  itemPressed: {
    opacity: 0.7,
  },
  routeLabel: {
    color: "rgba(255, 255, 255, 0.8)",
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
  },
  activeRouteLabel: {
    color: colors.white,
    fontWeight: typography.weights.bold,
  },
});
