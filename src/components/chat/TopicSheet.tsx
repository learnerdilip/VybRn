import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { BottomSheet } from "../shell/BottomSheet";
import { dimensions } from "../../data/journeyData";
import { DimensionId, JourneyStats } from "../../types";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { layout } from "../../theme/layout";

import { useJourney } from "../../hooks/useJourney";

type TopicSheetProps = {
  open?: boolean;
  visible?: boolean;
  onClose: () => void;
  stats?: JourneyStats;
  onPick?: (dim: DimensionId) => void;
  onPickDimension?: (dim: DimensionId) => void;
};

function stage(coverage: number) {
  if (coverage === 0) return "Not explored yet";
  if (coverage < 35) return "Just started";
  if (coverage < 70) return "Taking shape";
  if (coverage < 95) return "Clear picture";
  return "Fully understood";
}

export function TopicSheet({
  open,
  visible,
  onClose,
  stats,
  onPick,
  onPickDimension,
}: TopicSheetProps) {
  const { stats: journeyStats } = useJourney();
  const activeStats = stats || journeyStats;
  const isOpen = open ?? visible ?? false;
  const pickHandler = onPick || onPickDimension;
  const byDim = new Map(activeStats.perDimension.map((d) => [d.id, d.coverage]));

  return (
    <BottomSheet open={isOpen} onClose={onClose} title="What would you like to talk about?">
      <Text style={styles.helperText}>
        Pick any area and we'll go there next. You can always come back to the rest.
      </Text>

      <View style={styles.list}>
        {dimensions.map((d) => {
          const coverage = byDim.get(d.id) ?? 0;

          return (
            <Pressable
              key={d.id}
              onPress={() => {
                if (pickHandler) pickHandler(d.id);
                onClose();
              }}
              style={({ pressed }) => [styles.topicCard, pressed && styles.cardPressed]}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.chapterTitle}>{d.chapter}</Text>
                <Text style={styles.stageText}>{stage(coverage)}</Text>
              </View>

              <View style={styles.track}>
                <View style={[styles.fill, { width: `${Math.max(2, coverage)}%` }]} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  helperText: {
    fontSize: typography.sizes.sm,
    color: colors.mutedForeground,
    lineHeight: 18,
    marginBottom: 14,
  },
  list: {
    gap: 8,
  },
  topicCard: {
    backgroundColor: colors.surface,
    padding: 14,
    borderRadius: layout.radii.md,
  },
  cardPressed: {
    backgroundColor: colors.violetSoft,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  chapterTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.ink,
  },
  stageText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.violetDeep,
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.muted,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: colors.violet,
  },
});
