import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable, Modal } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Mic, MicOff, PhoneOff, Volume2 } from "lucide-react-native";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { layout } from "../../theme/layout";

type CallSheetProps = {
  open?: boolean;
  visible?: boolean;
  onClose?: () => void;
  onEnd?: (seconds: number, formatted: string) => void;
  currentTurn?: any;
  onAnswer?: (text: string) => void;
};

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function CallSheet({
  open,
  visible,
  onClose,
  onEnd,
  currentTurn,
  onAnswer,
}: CallSheetProps) {
  const isOpen = open ?? visible ?? false;
  const [connected, setConnected] = useState(false);
  const [secs, setSecs] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!isOpen) {
      setConnected(false);
      setSecs(0);
      setMuted(false);
      setSpeaker(false);
      return;
    }

    const timer = setTimeout(() => setConnected(true), 1800);
    return () => clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!connected || !isOpen) return;
    const interval = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [connected, isOpen]);

  const handleEnd = () => {
    if (onEnd) onEnd(secs, fmt(secs));
    if (onClose) onClose();
  };

  return (
    <Modal visible={isOpen} animationType="slide" transparent={false} onRequestClose={handleEnd}>
      <LinearGradient
        colors={[...colors.gradientVyb]}
        locations={[...colors.gradientVybLocations]}
        style={[
          styles.container,
          {
            paddingTop: insets.top + 40,
            paddingBottom: insets.bottom + 30,
          },
        ]}
      >
        <View style={styles.topSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>V</Text>
          </View>

          <Text style={styles.callerName}>Vyb</Text>
          <Text style={styles.statusText}>{connected ? fmt(secs) : "Calling…"}</Text>
          <Text style={styles.helperText}>
            {connected
              ? "Talk as long as you like — I'm listening, and I'll note what matters."
              : "Connecting you to your matchmaker"}
          </Text>
        </View>

        <View style={styles.controlsRow}>
          <Pressable
            onPress={() => setMuted((m) => !m)}
            style={[styles.controlBtn, muted && styles.controlBtnActive]}
          >
            {muted ? (
              <MicOff size={22} color={colors.violetDeep} />
            ) : (
              <Mic size={22} color={colors.white} />
            )}
          </Pressable>

          <Pressable onPress={handleEnd} style={styles.endCallBtn}>
            <PhoneOff size={26} color={colors.coral} />
          </Pressable>

          <Pressable
            onPress={() => setSpeaker((s) => !s)}
            style={[styles.controlBtn, speaker && styles.controlBtnActive]}
          >
            <Volume2 size={22} color={speaker ? colors.violetDeep : colors.white} />
          </Pressable>
        </View>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
  },
  topSection: {
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 32,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: typography.weights.black,
    color: colors.white,
  },
  callerName: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.black,
    color: colors.white,
  },
  statusText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: "rgba(255, 255, 255, 0.85)",
  },
  helperText: {
    maxWidth: 240,
    fontSize: typography.sizes.sm,
    color: "rgba(255, 255, 255, 0.75)",
    textAlign: "center",
    lineHeight: 18,
    marginTop: 4,
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 28,
  },
  controlBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  controlBtnActive: {
    backgroundColor: colors.white,
  },
  endCallBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    ...layout.shadows.soft,
  },
});
