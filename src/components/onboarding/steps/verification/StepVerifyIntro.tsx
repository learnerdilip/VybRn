import React from 'react';
import { View, Text } from 'react-native';
import { ScanFace } from 'lucide-react-native';
import { PillButton } from '@/components/shell/PillButton';
import { colors } from '@/theme/colors';
import { Step } from '../types';
import { onboardingStyles as styles } from '../styles';

interface StepVerifyIntroProps {
  jump: (step: Step) => void;
}

export function StepVerifyIntro({ jump }: StepVerifyIntroProps) {
  return (
    <View style={[styles.stepInner, styles.centerContent]}>
      <View style={styles.verifyIntroCircle}>
        <ScanFace size={44} color={colors.violet} />
      </View>
      <Text style={styles.interstitialTitle}>Let's verify it's really you.</Text>
      <Text style={styles.interstitialSubtitle}>
        This keeps Vyb safe and authentic for everyone looking for marriage. Every member you see has passed this check.
      </Text>
      <View style={[styles.bottomCta, { width: '100%' }]}>
        <PillButton onPress={() => jump('verifyScan')}>
          Start verification
        </PillButton>
      </View>
    </View>
  );
}

