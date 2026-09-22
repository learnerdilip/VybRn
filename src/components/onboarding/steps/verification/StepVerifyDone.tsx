import React from 'react';
import { View, Text } from 'react-native';
import { Check, ShieldCheck } from 'lucide-react-native';
import { PillButton } from '@/components/shell/PillButton';
import { colors } from '@/theme/colors';
import { Step } from '../types';
import { onboardingStyles as styles } from '../styles';

interface StepVerifyDoneProps {
  jump: (step: Step) => void;
}

export function StepVerifyDone({ jump }: StepVerifyDoneProps) {
  return (
    <View style={[styles.stepInner, styles.centerContent]}>
      <View style={styles.verifyDoneCircle}>
        <Check size={40} color={colors.white} strokeWidth={3} />
      </View>
      <Text style={styles.interstitialTitle}>You're verified</Text>
      <Text style={styles.interstitialSubtitle}>
        Great — you're officially an authenticated Vyb member.
      </Text>
      <View style={styles.verifiedBadge}>
        <ShieldCheck size={16} color={colors.violet} />
        <Text style={styles.verifiedBadgeText}>Verified member</Text>
      </View>
      <Text style={styles.verifiedFootnote}>
        This badge now sits on your profile, and on everyone I introduce you to.
      </Text>
      <View style={[styles.bottomCta, { width: '100%' }]}>
        <PillButton onPress={() => jump('feedIntro')}>
          Continue
        </PillButton>
      </View>
    </View>
  );
}

