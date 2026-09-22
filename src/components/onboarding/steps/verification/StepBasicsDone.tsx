import React from 'react';
import { View, Text } from 'react-native';
import { Check } from 'lucide-react-native';
import { PillButton } from '@/components/shell/PillButton';
import { colors } from '@/theme/colors';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepBasicsDoneProps {
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepBasicsDone({ next }: StepBasicsDoneProps) {
  return (
    <View style={[styles.stepInner, styles.centerContent]}>
      <View style={styles.interstitialIcon}>
        <Check size={40} color={colors.violet} />
      </View>
      <Text style={styles.interstitialTitle}>Basics done!</Text>
      <Text style={styles.interstitialSubtitle}>
        Now let's add a couple of photos and verify it's really you.
      </Text>
      <View style={[styles.bottomCta, { width: '100%' }]}>
        <PillButton onPress={() => next()}>Add photos</PillButton>
      </View>
    </View>
  );
}

