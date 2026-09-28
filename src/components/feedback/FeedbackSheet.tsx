import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, Pressable } from "react-native";
import { Check } from "lucide-react-native";
import { BottomSheet } from "../shell/BottomSheet";
import { PillButton } from "../shell/PillButton";
import { useDemo } from "../../hooks/useDemo";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { layout } from "../../theme/layout";
import { matchesApi } from '@/services/api';

type FeedbackSheetProps = {
  open: boolean;
  onClose: () => void;
  name: string;
  matchId?: string;
};

const options = ["Great connection", "It was fine", "Not for me"];

export function FeedbackSheet({ open, onClose, name, matchId }: FeedbackSheetProps) {
  const [choice, setChoice] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const { addFeedback } = useDemo();

  const handleSend = () => {
    if (!choice) return;
    if (matchId) {
      addFeedback({ matchId, name, choice, note });
      try {
        matchesApi.submitFeedback(matchId, { choice, note }).catch(() => {});
      } catch (e) {}
    }
    setSent(true);
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setSent(false);
      setChoice(null);
      setNote("");
    }, 250);
  };

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      title={sent ? undefined : `How did it go with ${name}?`}
    >
      {sent ? (
        <View style={styles.successContainer}>
          <View style={styles.successIconBox}>
            <Check size={32} color={colors.violet} strokeWidth={3} />
          </View>
          <Text style={styles.successTitle}>Vyb is listening</Text>
          <Text style={styles.successMessage}>
            Got it — I've adjusted what I look for, and my confidence in your shortlist went up.
          </Text>
          <View style={styles.doneBtnWrapper}>
            <PillButton variant="ghost" onPress={handleClose}>
              Done
            </PillButton>
          </View>
        </View>
      ) : (
        <View style={styles.formContainer}>
          <View style={styles.optionsList}>
            {options.map((o) => {
              const selected = choice === o;
              return (
                <Pressable
                  key={o}
                  onPress={() => setChoice(o)}
                  style={[styles.optionChip, selected ? styles.optionSelected : styles.optionUnselected]}
                >
                  <Text style={[styles.optionText, selected ? styles.optionTextSelected : styles.optionTextUnselected]}>
                    {o}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Tell Vyb what worked or didn't."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
            style={styles.textArea}
          />

          <View style={styles.submitBtnWrapper}>
            <PillButton disabled={!choice} onPress={handleSend}>
              Send to Vyb
            </PillButton>
          </View>
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  formContainer: {
    gap: 16,
    paddingTop: 8,
  },
  optionsList: {
    gap: 10,
  },
  optionChip: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: layout.radii.full,
    alignItems: "center",
    justifyContent: "center",
  },
  optionSelected: {
    backgroundColor: colors.coral,
    ...layout.shadows.coral,
  },
  optionUnselected: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },
  optionTextSelected: {
    color: colors.white,
  },
  optionTextUnselected: {
    color: colors.ink,
  },
  textArea: {
    backgroundColor: colors.surface,
    borderRadius: layout.radii.lg,
    padding: 14,
    fontSize: typography.sizes.base,
    color: colors.ink,
    minHeight: 80,
    textAlignVertical: "top",
  },
  submitBtnWrapper: {
    marginTop: 8,
  },
  successContainer: {
    alignItems: "center",
    paddingVertical: 24,
  },
  successIconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.violetSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  successTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.extrabold,
    color: colors.ink,
    marginBottom: 8,
  },
  successMessage: {
    fontSize: typography.sizes.base,
    color: colors.mutedForeground,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 20,
  },
  doneBtnWrapper: {
    width: "100%",
  },
});
