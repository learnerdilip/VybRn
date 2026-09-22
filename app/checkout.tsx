import React, { useState } from 'react';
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
import { Check, Lock, ShieldCheck } from 'lucide-react-native';
import { TopBar } from '@/components/shell/TopBar';
import { PillButton } from '@/components/shell/PillButton';
import { Confetti } from '@/components/shell/Confetti';
import { useDemo } from '@/hooks/useDemo';
import { plans, guaranteeLine } from '@/data/matchData';
import { colors, gradients } from '@/theme/colors';

const methods = [
  { id: 'upi', label: 'UPI', helper: 'Google Pay, PhonePe, Paytm' },
  { id: 'card', label: 'Card', helper: 'Visa, Mastercard, Amex' },
  { id: 'netbanking', label: 'Net banking', helper: 'All major Indian banks' },
];

export default function CheckoutScreen() {
  const router = useRouter();
  const { state, confirmPlan, plan } = useDemo();

  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [isPaying, setIsPaying] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const chosenPlan =
    plans.find((p) => p.id === state.pendingPlanId) || plan || plans[1];

  const handlePay = () => {
    setIsPaying(true);
    setTimeout(() => {
      confirmPlan();
      setIsPaying(false);
      setIsDone(true);
    }, 1400);
  };

  if (isDone) {
    return (
      <View style={[styles.container, styles.doneCenter]}>
        <Confetti />
        <View style={styles.doneCircle}>
          <Check size={36} color={colors.violet} strokeWidth={3} />
        </View>
        <Text style={styles.doneTitle}>You're on {chosenPlan.name}.</Text>
        <Text style={styles.doneSubtitle}>
          {chosenPlan.guaranteed
            ? guaranteeLine
            : "I'll keep searching and bring you introductions as they're ready."}
        </Text>
        <View style={styles.doneBtnBox}>
          <PillButton onPress={() => router.replace('/(tabs)/home')}>
            Back to my home
          </PillButton>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TopBar title="Confirm your plan" backTo="/pricing" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Plan Summary Card */}
        <LinearGradient
          colors={gradients.vyb}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.planCard}
        >
          <Text style={styles.planBadge}>YOUR PLAN</Text>
          <Text style={styles.planName}>{chosenPlan.name}</Text>
          <Text style={styles.planDuration}>{chosenPlan.duration}</Text>
          <Text style={styles.planPrice}>{chosenPlan.price}</Text>

          {chosenPlan.guaranteed && (
            <View style={styles.guaranteePill}>
              <ShieldCheck size={16} color={colors.sun} />
              <Text style={styles.guaranteePillText}>{guaranteeLine}</Text>
            </View>
          )}
        </LinearGradient>

        {/* Payment Methods */}
        <Text style={styles.methodHeading}>How you'd like to pay</Text>
        <View style={styles.methodsList}>
          {methods.map((m) => {
            const isSelected = selectedMethod === m.id;
            return (
              <TouchableOpacity
                key={m.id}
                activeOpacity={0.8}
                onPress={() => setSelectedMethod(m.id)}
                style={[
                  styles.methodCard,
                  isSelected ? styles.methodCardSelected : styles.methodCardDefault,
                ]}
              >
                <View style={styles.methodInfo}>
                  <Text style={styles.methodTitle}>{m.label}</Text>
                  <Text style={styles.methodSub}>{m.helper}</Text>
                </View>

                <View
                  style={[
                    styles.radioCircle,
                    isSelected ? styles.radioSelected : styles.radioDefault,
                  ]}
                >
                  {isSelected && <Check size={12} color={colors.white} strokeWidth={3} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.demoNote}>
          <Lock size={14} color={colors.textMuted} />
          <Text style={styles.demoNoteText}>
            Demo checkout — no real payment is taken.
          </Text>
        </View>
      </ScrollView>

      {/* Pay CTA */}
      <View style={styles.bottomBar}>
        <PillButton disabled={isPaying} onPress={handlePay}>
          {isPaying ? 'Confirming…' : `Pay ${chosenPlan.price}`}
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110,
  },
  planCard: {
    padding: 22,
    borderRadius: 24,
    shadowColor: colors.violet,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 4,
  },
  planBadge: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: 'rgba(255, 255, 255, 0.75)',
  },
  planName: {
    marginTop: 8,
    fontSize: 22,
    fontWeight: '900',
    color: colors.white,
  },
  planDuration: {
    marginTop: 2,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '500',
  },
  planPrice: {
    marginTop: 14,
    fontSize: 28,
    fontWeight: '900',
    color: colors.white,
  },
  guaranteePill: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    padding: 12,
    borderRadius: 16,
    marginTop: 14,
  },
  guaranteePillText: {
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.white,
    fontWeight: '600',
    flex: 1,
  },
  methodHeading: {
    marginTop: 28,
    fontSize: 15,
    fontWeight: '800',
    color: colors.foreground,
  },
  methodsList: {
    marginTop: 12,
    gap: 10,
  },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 20,
  },
  methodCardDefault: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  methodCardSelected: {
    backgroundColor: 'rgba(235, 94, 85, 0.06)',
    borderWidth: 1.5,
    borderColor: colors.coral,
  },
  methodInfo: {
    flex: 1,
  },
  methodTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.foreground,
  },
  methodSub: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDefault: {
    borderWidth: 2,
    borderColor: colors.border,
  },
  radioSelected: {
    backgroundColor: colors.coral,
  },
  demoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 24,
  },
  demoNoteText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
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
  doneCenter: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    textAlign: 'center',
  },
  doneCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(124, 92, 191, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  doneTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.foreground,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  doneSubtitle: {
    marginTop: 10,
    fontSize: 14.5,
    lineHeight: 22,
    color: colors.textMuted,
    textAlign: 'center',
    maxWidth: 300,
  },
  doneBtnBox: {
    width: '100%',
    marginTop: 32,
  },
});
