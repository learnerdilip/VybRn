import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  Animated,
} from "react-native";
import { Mic, Send, Shuffle } from "lucide-react-native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { layout } from "../../theme/layout";

type ChatComposerProps = {
  quickReplies?: string[];
  options?: string[];
  onSend: (text: string) => void;
  onPickOption?: (option: string) => void;
  placeholder?: string;
  disabled?: boolean;
  dictate?: () => string;
  onChangeTopic?: () => void;
};

export function ChatComposer({
  quickReplies,
  options,
  onSend,
  onPickOption,
  placeholder,
  disabled = false,
  dictate,
  onChangeTopic,
}: ChatComposerProps) {
  const replies = quickReplies || options || [];
  const [draft, setDraft] = useState("");
  const [voice, setVoice] = useState<"off" | "recording" | "transcribing">("off");
  const [secs, setSecs] = useState(0);

  const voicePulse = useRef(new Animated.Value(0.4)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (voice === "recording") {
      const interval = setInterval(() => setSecs((s) => s + 1), 1000);
      Animated.loop(
        Animated.sequence([
          Animated.timing(voicePulse, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(voicePulse, { toValue: 0.4, duration: 400, useNativeDriver: true }),
        ])
      ).start();

      return () => {
        clearInterval(interval);
        voicePulse.stopAnimation();
      };
    }
  }, [voice, voicePulse]);

  const startVoice = () => {
    setSecs(0);
    setVoice("recording");
  };

  const cancelVoice = () => {
    setVoice("off");
    setSecs(0);
  };

  const stopVoice = () => {
    setVoice("transcribing");
    timerRef.current = setTimeout(() => {
      const text = dictate ? dictate() : "";
      setDraft((d) => (d ? `${d} ${text}` : text));
      setVoice("off");
      setSecs(0);
    }, 900);
  };

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setDraft("");
  };

  if (voice !== "off") {
    return (
      <View style={styles.voiceContainer}>
        <View style={styles.waveformRow}>
          <View style={styles.waveformBars}>
            {Array.from({ length: 18 }).map((_, i) => (
              <Animated.View
                key={i}
                style={[
                  styles.waveformBar,
                  {
                    height: 8 + ((i * 7) % 18),
                    opacity: voice === "recording" ? voicePulse : 0.4,
                  },
                ]}
              />
            ))}
          </View>
          <Text style={styles.voiceTimerText}>
            {voice === "transcribing"
              ? "Writing it down…"
              : `0:${String(secs).padStart(2, "0")}`}
          </Text>
        </View>

        {voice === "recording" ? (
          <View style={styles.voiceActions}>
            <Pressable
              onPress={cancelVoice}
              style={[styles.voiceBtn, styles.voiceCancelBtn]}
            >
              <Text style={styles.voiceCancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={stopVoice}
              style={[styles.voiceBtn, styles.voiceStopBtn]}
            >
              <Text style={styles.voiceStopText}>Done</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    );
  }

  const showChips = replies.length > 0 || Boolean(onChangeTopic);

  return (
    <View style={styles.container}>
      {showChips ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
          keyboardShouldPersistTaps="handled"
        >
          {replies.map((q) => (
            <Pressable
              key={q}
              onPress={() => (onPickOption ? onPickOption(q) : onSend(q))}
              disabled={disabled}
              style={({ pressed }) => [
                styles.chip,
                disabled && styles.disabledChip,
                pressed && styles.pressedChip,
              ]}
            >
              <Text style={styles.chipText}>{q}</Text>
            </Pressable>
          ))}

          {onChangeTopic ? (
            <Pressable
              onPress={onChangeTopic}
              style={({ pressed }) => [
                styles.changeTopicBtn,
                pressed && styles.pressedChip,
              ]}
            >
              <Shuffle size={13} color={colors.mutedForeground} strokeWidth={2.4} />
              <Text style={styles.changeTopicText}>Change topic</Text>
            </Pressable>
          ) : null}
        </ScrollView>
      ) : null}

      <View style={styles.inputRow}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder={placeholder || "Tell Vyb in your own words…"}
          placeholderTextColor={colors.mutedForeground}
          style={styles.textInput}
          editable={!disabled}
          multiline={false}
          returnKeyType="send"
          onSubmitEditing={handleSend}
        />

        <Pressable
          onPress={startVoice}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel="Voice dictation"
          style={({ pressed }) => [
            styles.iconButton,
            styles.micButton,
            disabled && styles.disabledIcon,
            pressed && { opacity: 0.7 },
          ]}
        >
          <Mic size={18} color={colors.violetDeep} />
        </Pressable>

        <Pressable
          onPress={handleSend}
          disabled={disabled || !draft.trim()}
          accessibilityRole="button"
          accessibilityLabel="Send message"
          style={({ pressed }) => [
            styles.iconButton,
            styles.sendButton,
            (!draft.trim() || disabled) && styles.disabledIcon,
            pressed && { opacity: 0.8 },
          ]}
        >
          <Send size={16} color={colors.white} strokeWidth={2.5} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 10,
  },
  chipsScroll: {
    flexDirection: "row",
    gap: 8,
    paddingBottom: 10,
  },
  chip: {
    backgroundColor: colors.violetSoft,
    borderColor: "rgba(139, 92, 246, 0.3)",
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: layout.radii.full,
  },
  chipText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.violetDeep,
  },
  changeTopicBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: layout.radii.full,
  },
  changeTopicText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.mutedForeground,
  },
  disabledChip: {
    opacity: 0.45,
  },
  pressedChip: {
    opacity: 0.7,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: layout.radii.full,
    paddingHorizontal: 14,
    paddingVertical: 4,
    gap: 8,
  },
  textInput: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: colors.ink,
    paddingVertical: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  micButton: {
    backgroundColor: colors.violetSoft,
  },
  sendButton: {
    backgroundColor: colors.coral,
    ...layout.shadows.coral,
  },
  disabledIcon: {
    opacity: 0.4,
  },
  voiceContainer: {
    backgroundColor: colors.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    padding: 16,
    gap: 12,
  },
  waveformRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    borderRadius: layout.radii.full,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  waveformBars: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  waveformBar: {
    width: 3,
    backgroundColor: colors.violet,
    borderRadius: 2,
  },
  voiceTimerText: {
    fontSize: 12,
    fontWeight: typography.weights.extrabold,
    color: colors.violetDeep,
  },
  voiceActions: {
    flexDirection: "row",
    gap: 12,
  },
  voiceBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: layout.radii.full,
    alignItems: "center",
    justifyContent: "center",
  },
  voiceCancelBtn: {
    backgroundColor: colors.surface,
  },
  voiceStopBtn: {
    backgroundColor: colors.coral,
    ...layout.shadows.coral,
  },
  voiceCancelText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.mutedForeground,
  },
  voiceStopText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.white,
  },
});
