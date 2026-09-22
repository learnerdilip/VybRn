import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Animated, Dimensions } from "react-native";
import { colors } from "../../theme/colors";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const NUM_PIECES = 24;
const CONFETTI_COLORS = [colors.sun, colors.white, colors.coral, colors.violet];

export function Confetti() {
  const animations = useRef(
    Array.from({ length: NUM_PIECES }).map(() => ({
      y: new Animated.Value(0),
      x: new Animated.Value(0),
      rotate: new Animated.Value(0),
      opacity: new Animated.Value(1),
    }))
  ).current;

  useEffect(() => {
    const animList = animations.map((anim, i) => {
      const delay = (i % 8) * 120;
      const duration = 2000 + (i % 6) * 300;
      const targetX = ((i * 37) % 80) - 40;

      return Animated.parallel([
        Animated.timing(anim.y, {
          toValue: SCREEN_HEIGHT * 0.85,
          duration,
          delay,
          useNativeDriver: true,
        }),
        Animated.timing(anim.x, {
          toValue: targetX,
          duration,
          delay,
          useNativeDriver: true,
        }),
        Animated.timing(anim.rotate, {
          toValue: 6,
          duration,
          delay,
          useNativeDriver: true,
        }),
        Animated.timing(anim.opacity, {
          toValue: 0,
          duration: duration * 0.35,
          delay: delay + duration * 0.65,
          useNativeDriver: true,
        }),
      ]);
    });

    Animated.stagger(60, animList).start();
  }, [animations]);

  return (
    <View style={styles.container} pointerEvents="none">
      {animations.map((anim, i) => {
        const leftPercent = (i * 100) / NUM_PIECES;
        const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        const size = 6 + (i % 4) * 2;

        const spin = anim.rotate.interpolate({
          inputRange: [0, 6],
          outputRange: ["0deg", `${360 * (i % 2 === 0 ? 2 : -2)}deg`],
        });

        return (
          <Animated.View
            key={i}
            style={[
              styles.piece,
              {
                left: `${leftPercent}%`,
                width: size,
                height: size * 1.4,
                backgroundColor: color,
                opacity: anim.opacity,
                transform: [{ translateY: anim.y }, { translateX: anim.x }, { rotate: spin }],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",
    zIndex: 50,
  },
  piece: {
    position: "absolute",
    top: -20,
    borderRadius: 2,
  },
});
