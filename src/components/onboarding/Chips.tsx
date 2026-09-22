import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { layout } from "../../theme/layout";

type ChipsProps = {
  options: string[];
  value?: string | string[];
  onPick: (val: string) => void;
  columns?: boolean;
};

export function Chips({ options, value, onPick, columns = false }: ChipsProps) {
  const isSelected = (opt: string) => {
    if (Array.isArray(value)) {
      return value.includes(opt);
    }
    return value === opt;
  };

  return (
    <View style={[styles.container, columns && styles.columnContainer]}>
      {options.map((opt) => {
        const selected = isSelected(opt);

        return (
          <Pressable
            key={opt}
            onPress={() => onPick(opt)}
            style={({ pressed }) => [
              styles.chip,
              columns && styles.fullWidthChip,
              selected ? styles.chipSelected : styles.chipUnselected,
              pressed && { opacity: 0.88 },
            ]}
          >
            <Text style={[styles.chipText, selected ? styles.textSelected : styles.textUnselected]}>
              {opt}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  columnContainer: {
    flexDirection: "column",
    flexWrap: "nowrap",
  },
  chip: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: layout.radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  fullWidthChip: {
    width: "100%",
  },
  chipSelected: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
    ...layout.shadows.coral,
  },
  chipUnselected: {
    backgroundColor: colors.card,
    borderColor: colors.border,
  },
  chipText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  textSelected: {
    color: colors.white,
  },
  textUnselected: {
    color: colors.ink,
  },
});
