import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { TopBar } from '@/components/shell/TopBar';
import { PlanCard } from '@/components/matches/PlanCard';
import { useDemo } from '@/hooks/useDemo';
import { plans, guaranteeLine } from '@/data/matchData';
import { colors } from '@/theme/colors';
import { plansApi } from '@/services/api';

export default function PricingScreen() {
  const router = useRouter();
  const demo = useDemo();

  const [displayPlans, setDisplayPlans] = useState(plans);
  const [displayGuarantee, setDisplayGuarantee] = useState(guaranteeLine);

  useEffect(() => {
    let mounted = true;
    async function sync() {
      try {
        const res = await plansApi.getPlans();
        if (mounted && (res.data?.plans?.length ?? 0) > 0) {
          setDisplayPlans(res.data.plans as any);
          if (res.data.guarantee) {
            setDisplayGuarantee(res.data.guarantee);
          }
        }
      } catch { }
    }
    sync();
    return () => { mounted = false; };
  }, []);

  const handleSelectPlan = (id: string) => {
    demo.choosePlan(id);
    router.push('/checkout');
  };

  return (
    <View style={styles.container}>
      <TopBar title="Plans" backTo="/profile" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headline}>Three ways to keep me looking.</Text>
        <Text style={styles.subheadline}>
          Modern compatibility science, a real matchmaker, and one plan that puts a guarantee behind it.
        </Text>

        <View style={styles.plansList}>
          {displayPlans.map((p) => (
            <PlanCard
              key={p.id}
              plan={p}
              selected={demo.plan?.id === p.id}
              onSelect={handleSelectPlan}
              ctaLabel={
                demo.plan?.id === p.id ? 'Your current plan' : 'Choose this plan'
              }
            />
          ))}
        </View>

        <View style={styles.guaranteeBox}>
          <Text style={styles.guaranteeText}>{displayGuarantee}</Text>
        </View>

        <Text style={styles.footerDomain}>vybmatch.ai</Text>
      </ScrollView>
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110,
  },
  headline: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.foreground,
    letterSpacing: -0.5,
  },
  subheadline: {
    marginTop: 6,
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 18,
  },
  plansList: {
    marginTop: 24,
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
  footerDomain: {
    marginTop: 20,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
  },
});
