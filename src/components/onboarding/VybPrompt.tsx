import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '@/theme/colors';

interface VybPromptProps {
  line?: string;
  question: string;
  helper?: string;
}

export function VybPrompt({ line, question, helper }: VybPromptProps) {
  return (
    <View style={styles.container}>
      <View style={styles.badgeRow}>
        <LinearGradient
          colors={gradients.vyb}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatarCircle}
        >
          <Text style={styles.avatarLetter}>V</Text>
        </LinearGradient>
        <Text style={styles.badgeText}>Vyb</Text>
      </View>

      {line ? <Text style={styles.lineText}>{line}</Text> : null}

      <Text style={styles.questionText}>{question}</Text>

      {helper ? <Text style={styles.helperText}>{helper}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatarCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.white,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: colors.textMuted,
  },
  lineText: {
    marginTop: 12,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.textMuted,
  },
  questionText: {
    marginTop: 8,
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 32,
    letterSpacing: -0.5,
    color: colors.foreground,
  },
  helperText: {
    marginTop: 10,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
});
