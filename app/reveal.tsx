import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { TopBar } from '@/components/shell/TopBar';
import { Confetti } from '@/components/shell/Confetti';
import { TraitBars } from '@/components/profile/TraitBars';
import { useJourney } from '@/hooks/useJourney';
import { colors, gradients } from '@/theme/colors';

export default function RevealScreen() {
  const router = useRouter();
  const { stats } = useJourney();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 400);
    return () => clearTimeout(timer);
  }, []);

  const started = stats.answered > 0;

  return (
    <LinearGradient
      colors={gradients.vyb}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <Confetti />
      <TopBar title="Your Emotional Profile" variant="transparent" backTo="/profile" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!show ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.white} />
            <Text style={styles.loadingTitle}>Opening your emotional profile…</Text>
            <Text style={styles.loadingSubtitle}>
              This is where everything you tell me turns into your Vyb.
            </Text>
          </View>
        ) : (
          <View style={styles.content}>
            <Text style={styles.statusBadge}>
              {started ? 'IN PROGRESS' : 'STARTING OUT'}
            </Text>

            <Text style={styles.title}>
              {started ? 'Your Vyb is taking shape.' : 'This is where your Vyb begins.'}
            </Text>

            <Text style={styles.description}>
              {started
                ? "This is what I'll match on — not your salary, not your stars. The more we talk, the more certain I get."
                : "Nine areas make up your Vyb, and right now they're all empty. Every answer you give me fills them in — and that's what I match on, not your salary or your stars."}
            </Text>

            {/* Metrics */}
            <View style={styles.statsCard}>
              <View style={styles.statCol}>
                <Text style={styles.statNumber}>{stats.built}%</Text>
                <Text style={styles.statLabel}>VYB BUILT</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statCol}>
                <Text style={[styles.statNumber, { color: colors.sun }]}>
                  {stats.confidence}%
                </Text>
                <Text style={styles.statLabel}>CONFIDENCE</Text>
              </View>
              <Text style={styles.statCaption}>
                Keep chatting in the Vyb tab to push both up.
              </Text>
            </View>

            {/* CTAs */}
            <View style={styles.ctaGroup}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => router.push('/chat')}
                style={styles.primaryBtn}
              >
                <Text style={styles.primaryBtnText}>
                  {started ? 'Keep building my Vyb' : 'Chat now to build your Vyb'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push('/trial')}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>Start my 7 days</Text>
              </TouchableOpacity>
            </View>

            {/* Trait Bars */}
            <Text style={styles.traitsHeader}>
              WHAT VYB UNDERSTANDS SO FAR · SCROLL FOR ALL TEN
            </Text>
            <View style={styles.traitsCard}>
              <TraitBars onGradient />
            </View>
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  loadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  loadingTitle: {
    marginTop: 20,
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
  loadingSubtitle: {
    marginTop: 8,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.75)',
    textAlign: 'center',
    maxWidth: 240,
    lineHeight: 18,
  },
  content: {
    paddingTop: 8,
  },
  statusBadge: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
    color: colors.sun,
  },
  title: {
    marginTop: 8,
    fontSize: 28,
    fontWeight: '900',
    color: colors.white,
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  description: {
    marginTop: 10,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  statsCard: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  statCol: {
    alignItems: 'center',
    paddingRight: 8,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.white,
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.75)',
    marginTop: 2,
    letterSpacing: 1,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    marginHorizontal: 12,
  },
  statCaption: {
    flex: 1,
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.85)',
    textAlign: 'right',
    lineHeight: 15,
  },
  ctaGroup: {
    marginTop: 20,
    gap: 10,
  },
  primaryBtn: {
    borderRadius: 26,
    backgroundColor: colors.white,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.coral,
  },
  secondaryBtn: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.85)',
  },
  traitsHeader: {
    marginTop: 28,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: 'rgba(255, 255, 255, 0.75)',
  },
  traitsCard: {
    marginTop: 10,
    padding: 18,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
});
