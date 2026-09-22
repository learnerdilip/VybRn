import React from 'react';
import { View, Text } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { PillButton } from '@/components/shell/PillButton';
import { colors } from '@/theme/colors';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepPrefsIntroProps {
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPrefsIntro({ next }: StepPrefsIntroProps) {
  return (
    <View style={[styles.stepInner, styles.centerContent]}>
      <View style={styles.interstitialIcon}>
        <Sparkles size={36} color={colors.coral} />
      </View>
      <Text style={styles.interstitialTitle}>Now, about who you're looking for.</Text>
      <Text style={styles.interstitialSubtitle}>
        These are your guardrails — dealbreakers and must-haves. I'll make sure every match meets these.
      </Text>
      <View style={[styles.bottomCta, { width: '100%' }]}>
        <PillButton onPress={() => next()}>Set must-haves</PillButton>
      </View>
    </View>
  );
}

