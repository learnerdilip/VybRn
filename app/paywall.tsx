import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { TopBar } from '@/components/shell/TopBar';
import { PlanCard } from '@/components/matches/PlanCard';
import { PillButton } from '@/components/shell/PillButton';
import { useDemo } from '@/hooks/useDemo';
import { plans, guaranteeLine } from '@/data/matchData';
import { colors, gradients } from '@/theme/colors';

export default function PaywallScreen() {
  const router = useRouter();
  const demo = useDemo();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(
    demo.state.pendingPlanId || 'plus'
  );

  const handleChoose = (id: string) => {
    setSelectedPlan(id);
    demo.choosePlan(id);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={gradients.vyb}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TopBar
            title="Your trial"
            variant="transparent"
            backTo="/home"
            right={
              <View style={styles.dayPill}>
                <Text style={styles.dayPillText}>Day {demo.day} of 7</Text>
              </View>
            }
          />
          <View style={styles.headerBody}>
            <Text style={styles.headerTitle}>
              You've seen what Vyb can find. Ready to let me keep looking?
            </Text>
            <Text style={styles.headerSub}>
              Two curated introductions in seven days, both with a full compatibility breakdown. Pick a plan and I'll keep going.
            </Text>
          </View>
        </LinearGradient>

        <View style={styles.plansContainer}>
          <View style={styles.plansList}>
            {plans.map((p) => (
              <PlanCard
                key={p.id}
                plan={p}
                selected={selectedPlan === p.id}
                onSelect={handleChoose}
                ctaLabel="Select plan"
              />
            ))}
          </View>

          <View style={styles.guaranteeBox}>
            <Text style={styles.guaranteeText}>{guaranteeLine}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <PillButton
          disabled={!selectedPlan}
          onPress={() => router.push('/checkout')}
        >
          {selectedPlan ? 'Continue' : 'Select a plan to continue'}
        </PillButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  header: {
    paddingBottom: 28,
  },
  dayPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  dayPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.white,
  },
  headerBody: {
    paddingHorizontal: 20,
    marginTop: 8,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: colors.white,
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  headerSub: {
    marginTop: 8,
    fontSize: 13.5,
    lineHeight: 20,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  plansContainer: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  plansList: {
    gap: 20,
  },
  guaranteeBox: {
    marginTop: 24,
    padding: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(244, 162, 97, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(244, 162, 97, 0.3)',
  },
  guaranteeText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    color: colors.foreground,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
  },
});
