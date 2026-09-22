import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { useRouter } from "expo-router";
import Svg, { Circle } from "react-native-svg";
import { MessageCircle } from "lucide-react-native";
import { useJourney } from "../../hooks/useJourney";
import { dimensions } from "../../data/journeyData";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { layout } from "../../theme/layout";

export function Ring({ value, size = 84 }: { value: number; size?: number }) {
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - Math.min(100, Math.max(0, value)) / 100);

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: "-90deg" }] }}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.muted}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.violet}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

export function ChapterStrip({ chapter = "Your Vyb" }: { chapter?: string }) {
  const { stats } = useJourney();

  return (
    <View style={styles.stripContainer}>
      <View style={styles.stripHeader}>
        <Text style={styles.stripChapter} numberOfLines={1}>
          {chapter}
        </Text>
        <Text style={styles.stripStats}>
          {stats.built}% built · {stats.confidence}% confidence
        </Text>
      </View>

      <View style={styles.segmentsRow}>
        {stats.perDimension.map((d) => (
          <View key={d.id} style={styles.segmentTrack}>
            <View
              style={[
                styles.segmentFill,
                { width: `${Math.max(0, Math.min(100, d.coverage))}%` },
              ]}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

export function VybMeterCard() {
  const { stats } = useJourney();
  const router = useRouter();

  const nextMark = stats.built < 60 ? 60 : stats.built < 90 ? 90 : 100;
  const hint =
    stats.built >= 100
      ? "Your Vyb is fully built. Every chat now sharpens my confidence."
      : `About ${Math.max(5, Math.round((nextMark - stats.built) * 1.2))} minutes of chat would take you past ${nextMark}%.`;

  return (
    <View style={styles.cardContainer}>
      <View style={styles.cardTopRow}>
        <View style={styles.ringWrapper}>
          <Ring value={stats.built} size={76} />
          <Text style={styles.ringCenterText}>{stats.built}%</Text>
        </View>

        <View style={styles.cardInfo}>
          <Text style={styles.badgeLabel}>YOUR VYB</Text>
          <Text style={styles.cardMainStats}>
            {stats.built}% built · {stats.confidence}% confidence
          </Text>
          <Text style={styles.cardHintText}>{hint}</Text>
        </View>
      </View>

      <Pressable
        onPress={() => router.navigate("/chat" as any)}
        style={({ pressed }) => [styles.chatCtaBtn, pressed && { opacity: 0.9 }]}
      >
        <MessageCircle size={16} color={colors.white} />
        <Text style={styles.chatCtaText}>Chat with Vyb</Text>
      </Pressable>
    </View>
  );
}

export function VybMeterPanel() {
  const { stats } = useJourney();
  const router = useRouter();

  const topics = stats.nextTopics.length
    ? stats.nextTopics.join(" and ")
    : "nothing urgent — it now refines what it already knows";

  return (
    <View style={styles.panelContainer}>
      <View style={styles.panelTopRow}>
        <View style={styles.ringWrapper}>
          <Ring value={stats.built} size={88} />
          <View style={styles.panelRingCenter}>
            <Text style={styles.panelPercentText}>{stats.built}%</Text>
            <Text style={styles.panelBuiltLabel}>BUILT</Text>
          </View>
        </View>

        <View style={styles.panelInfo}>
          <Text style={styles.panelConfidenceValue}>{stats.confidence}%</Text>
          <Text style={styles.panelConfidenceLabel}>confidence in your Vyb</Text>
          <Text style={styles.panelStatsSummary}>
            {stats.answered} answers · about {stats.minutes} min of conversation
          </Text>
        </View>
      </View>

      <View style={styles.panelSegmentsRow}>
        {stats.perDimension.map((d) => (
          <View key={d.id} style={styles.segmentTrack}>
            <View
              style={[
                styles.segmentFill,
                { width: `${Math.max(0, Math.min(100, d.coverage))}%` },
              ]}
            />
          </View>
        ))}
      </View>

      <Text style={styles.chaptersCoveredText}>
        {stats.perDimension.filter((d) => d.coverage >= 60).length} of {dimensions.length} chapters covered
      </Text>

      <Text style={styles.panelTopicsText}>
        <Text style={{ fontWeight: typography.weights.bold }}>Vyb still wants to understand: </Text>
        {topics}.
      </Text>

      <Pressable
        onPress={() => router.navigate("/chat" as any)}
        style={({ pressed }) => [styles.panelCtaBtn, pressed && { opacity: 0.9 }]}
      >
        <Text style={styles.panelCtaText}>
          {stats.complete ? "Continue conversation" : "Keep building my Vyb"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  stripContainer: {
    backgroundColor: colors.card,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
  },
  stripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  stripChapter: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.ink,
    flex: 1,
  },
  stripStats: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.violetDeep,
  },
  segmentsRow: {
    flexDirection: "row",
    gap: 4,
  },
  segmentTrack: {
    flex: 1,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.muted,
    overflow: "hidden",
  },
  segmentFill: {
    height: "100%",
    borderRadius: 2.5,
    backgroundColor: colors.violet,
  },
  cardContainer: {
    backgroundColor: colors.card,
    borderRadius: layout.radii.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...layout.shadows.soft,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  ringWrapper: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  ringCenterText: {
    position: "absolute",
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.extrabold,
    color: colors.ink,
  },
  cardInfo: {
    flex: 1,
  },
  badgeLabel: {
    fontSize: 10,
    fontWeight: typography.weights.extrabold,
    letterSpacing: 1.2,
    color: colors.violetDeep,
  },
  cardMainStats: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.extrabold,
    color: colors.ink,
    marginTop: 2,
  },
  cardHintText: {
    fontSize: typography.sizes.sm,
    color: colors.mutedForeground,
    lineHeight: 16,
    marginTop: 3,
  },
  chatCtaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.violet,
    borderRadius: layout.radii.full,
    paddingVertical: 12,
    marginTop: 14,
    ...layout.shadows.violet,
  },
  chatCtaText: {
    color: colors.white,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  panelContainer: {
    backgroundColor: colors.card,
    borderRadius: layout.radii.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    ...layout.shadows.soft,
  },
  panelTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
  },
  panelRingCenter: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  panelPercentText: {
    fontSize: 19,
    fontWeight: typography.weights.extrabold,
    color: colors.ink,
    lineHeight: 22,
  },
  panelBuiltLabel: {
    fontSize: 8,
    fontWeight: typography.weights.extrabold,
    letterSpacing: 1,
    color: colors.mutedForeground,
  },
  panelInfo: {
    flex: 1,
  },
  panelConfidenceValue: {
    fontSize: 28,
    fontWeight: typography.weights.extrabold,
    color: colors.violetDeep,
    lineHeight: 30,
  },
  panelConfidenceLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.ink,
    marginTop: 2,
  },
  panelStatsSummary: {
    fontSize: typography.sizes.xs,
    color: colors.mutedForeground,
    marginTop: 4,
  },
  panelSegmentsRow: {
    flexDirection: "row",
    gap: 4,
    marginTop: 18,
  },
  chaptersCoveredText: {
    fontSize: typography.sizes.xs,
    color: colors.mutedForeground,
    marginTop: 6,
    fontWeight: typography.weights.medium,
  },
  panelTopicsText: {
    fontSize: typography.sizes.sm,
    color: colors.ink,
    lineHeight: 18,
    marginTop: 14,
  },
  panelCtaBtn: {
    backgroundColor: colors.coral,
    borderRadius: layout.radii.full,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 16,
    ...layout.shadows.coral,
  },
  panelCtaText: {
    color: colors.white,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
});
