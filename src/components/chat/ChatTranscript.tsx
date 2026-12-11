import React, { useRef, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, Animated } from "react-native";
import { ChatMsg } from "../../types";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { layout } from "../../theme/layout";

type ChatTranscriptProps = {
  messages: ChatMsg[];
  typing?: boolean;
  isTyping?: boolean;
  typingLabel?: string;
  streamingText?: string | null;
};

function TypingIndicator({ label = "Vyb is typing…" }: { label?: string }) {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const createAnim = (dot: Animated.Value, delay: number) => {
      return Animated.loop(
        Animated.sequence([
          Animated.timing(dot, {
            toValue: -5,
            duration: 300,
            delay,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ])
      );
    };

    const a1 = createAnim(dot1, 0);
    const a2 = createAnim(dot2, 140);
    const a3 = createAnim(dot3, 280);

    a1.start();
    a2.start();
    a3.start();

    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, [dot1, dot2, dot3]);

  return (
    <View style={styles.typingContainer}>
      <View style={styles.typingDots}>
        <Animated.View style={[styles.typingDot, { transform: [{ translateY: dot1 }] }]} />
        <Animated.View style={[styles.typingDot, { transform: [{ translateY: dot2 }] }]} />
        <Animated.View style={[styles.typingDot, { transform: [{ translateY: dot3 }] }]} />
      </View>
      {label ? <Text style={styles.typingLabel}>{label}</Text> : null}
    </View>
  );
}

export function ChatTranscript({
  messages,
  typing,
  isTyping,
  typingLabel,
  streamingText,
}: ChatTranscriptProps) {
  const showTyping = (typing ?? isTyping ?? false) && !streamingText;
  const scrollRef = useRef<ScrollView>(null);
  let shownDay: number | undefined;

  useEffect(() => {
    const timeout = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 60);
    return () => clearTimeout(timeout);
  }, [messages, typing, isTyping, streamingText]);

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {messages.map((m, i) => {
        const newDay = m.day !== undefined && m.day !== shownDay;
        if (m.day !== undefined) shownDay = m.day;
        const isVyb = m.from === "vyb";

        return (
          <View key={i} style={styles.messageGroup}>
            {newDay ? (
              <View style={styles.daySeparator}>
                <View style={styles.separatorLine} />
                <View style={styles.dayBadge}>
                  <Text style={styles.dayText}>Day {m.day} of 7</Text>
                </View>
                <View style={styles.separatorLine} />
              </View>
            ) : null}

            <View style={[styles.bubble, isVyb ? styles.vybBubble : styles.userBubble]}>
              <Text style={[styles.messageText, isVyb ? styles.vybText : styles.userText]}>
                {m.text}
              </Text>
            </View>
          </View>
        );
      })}

      {streamingText ? (
        <View style={styles.messageGroup}>
          <View style={[styles.bubble, styles.vybBubble]}>
            <Text style={[styles.messageText, styles.vybText]}>
              {streamingText}
              <Text style={styles.cursor}>▊</Text>
            </Text>
          </View>
        </View>
      ) : null}

      {showTyping ? <TypingIndicator label={typingLabel} /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  messageGroup: {
    gap: 8,
  },
  daySeparator: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
    gap: 12,
  },
  separatorLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  dayBadge: {
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: layout.radii.full,
  },
  dayText: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.mutedForeground,
  },
  bubble: {
    maxWidth: "84%",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  vybBubble: {
    alignSelf: "flex-start",
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 4,
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: colors.coral,
    borderBottomRightRadius: 4,
    ...layout.shadows.coral,
  },
  messageText: {
    fontSize: typography.sizes.base,
    lineHeight: 20,
  },
  vybText: {
    color: colors.ink,
    fontWeight: typography.weights.medium,
  },
  userText: {
    color: colors.white,
    fontWeight: typography.weights.semibold,
  },
  typingContainer: {
    alignSelf: "flex-start",
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginVertical: 4,
  },
  typingDots: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.violet,
  },
  typingLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.mutedForeground,
  },
  cursor: {
    color: colors.coral,
    fontSize: typography.sizes.sm,
  },
});
