import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Confetti } from '@/components/shell/Confetti';
import { PillButton } from '@/components/shell/PillButton';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useDemo } from '@/hooks/useDemo';
import { colors } from '@/theme/colors';

export default function TrialStartScreen() {
  const router = useRouter();
  const { data } = useOnboarding();
  const { day, startTrial, logActivity, markAnnounced } = useDemo();

  useEffect(() => {
    startTrial();
    if (markAnnounced('trial-started')) {
      logActivity(
        'Your 7-day trial began',
        'I started shortlisting the moment you finished sign-up.'
      );
    }
  }, [startTrial, logActivity, markAnnounced]);

  return (
    <SafeAreaView style={styles.safeContainer} edges={['top', 'bottom']}>
      <Confetti />
      <View style={styles.content}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Day {day} of 7</Text>
        </View>

        <Text style={styles.title}>Your 7-day free trial starts now.</Text>
        <Text style={styles.subtitle}>
          Vyb is already searching{data.city ? ` in ${data.city}` : ''}. You'll get your first curated
          introduction soon — two are included in your trial, each with a full compatibility breakdown.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardHeading}>WHAT HAPPENS NEXT</Text>
          <View style={styles.bulletList}>
            <Text style={styles.bulletItem}>
              • I shortlist quietly, and only bring you people worth your time.
            </Text>
            <Text style={styles.bulletItem}>
              • Every introduction comes with the reasons behind it.
            </Text>
            <Text style={styles.bulletItem}>
              • After each meeting, tell me how it went — I sharpen from there.
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <PillButton onPress={() => router.replace('/(tabs)/home')}>
            Go to my dashboard
          </PillButton>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center',
  },
  badge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.sun,
    marginBottom: 24,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.ink,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: colors.foreground,
    textAlign: 'center',
    letterSpacing: -0.5,
    lineHeight: 36,
  },
  subtitle: {
    marginTop: 12,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    marginTop: 32,
    padding: 20,
    borderRadius: 24,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeading: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: colors.textMuted,
    marginBottom: 12,
  },
  bulletList: {
    gap: 10,
  },
  bulletItem: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.foreground,
    lineHeight: 20,
  },
  footer: {
    width: '100%',
    marginTop: 36,
  },
});
