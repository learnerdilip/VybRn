import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Check } from "lucide-react-native";
import { Plan } from "../../types";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { layout } from "../../theme/layout";

type PlanCardProps = {
  plan: Plan;
  selected?: boolean;
  onSelect?: (id: string) => void;
  ctaLabel?: string;
};

export function PlanCard({
  plan,
  selected = false,
  onSelect,
  ctaLabel = "Choose this plan",
}: PlanCardProps) {
  const hero = plan.highlighted;

  return (
    <View
      style={[
        styles.card,
        hero ? styles.heroCard : styles.standardCard,
        selected && styles.selectedRing,
      ]}
    >
      <View style={styles.badgeRow}>
        {hero ? (
          <View style={styles.popularBadge}>
            <Text style={styles.popularBadgeText}>MOST POPULAR</Text>
          </View>
        ) : null}

        {plan.guaranteed ? (
          <View style={styles.guaranteeBadge}>
            <Text style={styles.guaranteeBadgeText}>GUARANTEED MATCH</Text>
          </View>
        ) : null}
      </View>

      <Text style={[styles.planName, hero ? styles.textWhite : styles.textInk]}>
        {plan.name}
      </Text>
      <Text style={[styles.duration, hero ? styles.textWhiteFaded : styles.textMuted]}>
        {plan.duration}
      </Text>

      <Text style={[styles.price, hero ? styles.textSun : styles.textCoral]}>
        {plan.price}
      </Text>
      <Text style={[styles.blurb, hero ? styles.textWhiteFaded : styles.textMuted]}>
        {plan.blurb}
      </Text>

      <View style={styles.featuresList}>
        {plan.features.map((f) => (
          <View key={f} style={styles.featureRow}>
            <Check
              size={16}
              color={hero ? colors.sun : colors.violet}
              strokeWidth={3}
              style={styles.featureCheck}
            />
            <Text
              style={[styles.featureText, hero ? styles.textWhiteFaded : styles.textInkFaded]}
            >
              {f}
            </Text>
          </View>
        ))}
      </View>

      {onSelect ? (
        <Pressable
          onPress={() => onSelect(plan.id)}
          style={({ pressed }) => [
            styles.ctaButton,
            selected
              ? styles.ctaSelected
              : hero
              ? styles.ctaHero
              : styles.ctaStandard,
            pressed && { opacity: 0.9 },
          ]}
        >
          <Text
            style={[
              styles.ctaText,
              selected
                ? styles.ctaTextWhite
                : hero
                ? styles.ctaTextCoral
                : styles.ctaTextWhite,
            ]}
          >
            {selected ? "Selected" : ctaLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: layout.radii.xl,
    padding: 20,
    position: "relative",
  },
  heroCard: {
    backgroundColor: colors.coral,
    ...layout.shadows.coral,
  },
  standardCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    ...layout.shadows.soft,
  },
  selectedRing: {
    borderWidth: 2.5,
    borderColor: colors.violet,
  },
  badgeRow: {
    position: "absolute",
    top: -12,
    left: 18,
    flexDirection: "row",
    gap: 8,
  },
  popularBadge: {
    backgroundColor: colors.violet,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: layout.radii.full,
  },
  popularBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: typography.weights.extrabold,
    letterSpacing: 0.8,
  },
  guaranteeBadge: {
    backgroundColor: colors.sun,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: layout.radii.full,
  },
  guaranteeBadgeText: {
    color: colors.ink,
    fontSize: 9,
    fontWeight: typography.weights.extrabold,
    letterSpacing: 0.8,
  },
  planName: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.extrabold,
    marginTop: 4,
  },
  duration: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    marginTop: 2,
  },
  price: {
    fontSize: 26,
    fontWeight: typography.weights.black,
    marginTop: 12,
  },
  blurb: {
    fontSize: typography.sizes.sm,
    lineHeight: 18,
    marginTop: 8,
  },
  featuresList: {
    marginTop: 16,
    gap: 10,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  featureCheck: {
    marginTop: 2,
  },
  featureText: {
    fontSize: typography.sizes.sm,
    lineHeight: 18,
    flex: 1,
  },
  ctaButton: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: layout.radii.full,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaHero: {
    backgroundColor: colors.white,
  },
  ctaStandard: {
    backgroundColor: colors.ink,
  },
  ctaSelected: {
    backgroundColor: colors.violet,
  },
  ctaText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  ctaTextCoral: {
    color: colors.coral,
  },
  ctaTextWhite: {
    color: colors.white,
  },
  textWhite: {
    color: colors.white,
  },
  textWhiteFaded: {
    color: "rgba(255, 255, 255, 0.9)",
  },
  textInk: {
    color: colors.ink,
  },
  textInkFaded: {
    color: "rgba(36, 22, 35, 0.8)",
  },
  textMuted: {
    color: colors.mutedForeground,
  },
  textSun: {
    color: colors.sun,
  },
  textCoral: {
    color: colors.coral,
  },
});
