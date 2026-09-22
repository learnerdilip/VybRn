import React from "react";
import { View, StyleSheet } from "react-native";
import { Star } from "lucide-react-native";
import { colors } from "../../theme/colors";

type StarRatingProps = {
  value: number;
  size?: number;
  color?: string;
  muted?: boolean;
};

export function StarRating({
  value,
  size = 16,
  color = colors.coral,
  muted = false,
}: StarRatingProps) {
  const shown = muted ? 0 : Math.max(0, Math.min(5, value));

  return (
    <View style={styles.container} accessibilityRole="image" accessibilityLabel={`${value} out of 5 stars`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fillAmount = Math.max(0, Math.min(1, shown - i));

        return (
          <View key={i} style={[styles.starBox, { width: size, height: size }]}>
            {/* Background empty star */}
            <Star
              size={size}
              color={color}
              strokeWidth={1.8}
              fill="transparent"
              style={styles.emptyStar}
            />

            {/* Filled star overlay with width clipping */}
            {fillAmount > 0 ? (
              <View style={[styles.filledClip, { width: `${fillAmount * 100}%` }]}>
                <Star size={size} color={color} strokeWidth={1.8} fill={color} />
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  starBox: {
    position: "relative",
  },
  emptyStar: {
    position: "absolute",
    top: 0,
    left: 0,
    opacity: 0.3,
  },
  filledClip: {
    position: "absolute",
    top: 0,
    left: 0,
    overflow: "hidden",
    height: "100%",
  },
});
