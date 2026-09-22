import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { dimensions } from "../../data/journeyData";
import { useJourney } from "../../hooks/useJourney";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { layout } from "../../theme/layout";

type TraitBarsProps = {
  compact?: boolean;
  onGradient?: boolean;
};

function stage(coverage: number) {
  if (coverage === 0) return { label: "Not explored yet", tone: "muted" as const };
  if (coverage < 35) return { label: "Just started", tone: "muted" as const };
  if (coverage < 70) return { label: "Taking shape", tone: "mid" as const };
  if (coverage < 95) return { label: "Clear picture", tone: "high" as const };
  return { label: "Fully understood", tone: "high" as const };
}

export function TraitBars({ compact = false, onGradient = false }: TraitBarsProps) {
  const { stats } = useJourney();
  const byDim = new Map(stats.perDimension.map((d) => [d.id, d.coverage]));

  const rows = compact
    ? [...dimensions].sort((a, b) => (byDim.get(b.id) ?? 0) - (byDim.get(a.id) ?? 0)).slice(0, 4)
    : dimensions;

  return (
    <View style={styles.container}>
      {rows.map((d) => {
        const coverage = byDim.get(d.id) ?? 0;
        const s = stage(coverage);

        const labelColor = onGradient ? colors.white : colors.ink;
        const statusColor = onGradient
          ? s.tone === "muted"
            ? "rgba(255, 255, 255, 0.65)"
            : colors.sun
          : s.tone === "muted"
          ? colors.mutedForeground
          : colors.violetDeep;

        const trackColor = onGradient ? "rgba(255, 255, 255, 0.25)" : colors.muted;
        const fillColor = onGradient ? colors.sun : colors.violet;

        return (
          <View key={d.id} style={styles.row}>
            <View style={styles.rowHeader}>
              <Text style={[styles.dimensionName, { color: labelColor }]}>{d.short}</Text>
              <Text style={[styles.stageLabel, { color: statusColor }]}>{s.label}</Text>
            </View>

            <View style={[styles.track, { backgroundColor: trackColor }]}>
              <View
                style={[
                  styles.fill,
                  {
                    backgroundColor: fillColor,
                    width: `${Math.max(2, coverage)}%`,
                  },
                ]}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  row: {
    gap: 6,
  },
  rowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dimensionName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  stageLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  track: {
    height: 7,
    borderRadius: 3.5,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 3.5,
  },
});
