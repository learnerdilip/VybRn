import React from 'react';
import { View, Text } from 'react-native';
import { Sparkles, Camera } from 'lucide-react-native';
import { PillButton } from '@/components/shell/PillButton';
import { providerCopy } from '@/data/onboardingData';
import { colors } from '@/theme/colors';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepOAuthProps {
  data: OnboardingData;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepOAuth({ data, next }: StepOAuthProps) {
  const provider = data.authMethod === 'instagram' ? 'instagram' : 'google';
  const info = providerCopy[provider];
  return (
    <View style={[styles.stepInner, styles.centerContent]}>
      <View style={styles.oauthIconCircle}>
        {provider === 'google' ? (
          <Sparkles size={32} color={colors.sun} />
        ) : (
          <Camera size={32} color={colors.coral} />
        )}
      </View>
      <Text style={styles.oauthTitle}>Continue with {info.name}</Text>
      <Text style={styles.oauthSubtitle}>{info.blurb}</Text>
      <View style={[styles.bottomCta, { width: '100%' }]}>
        <PillButton onPress={() => next({ oauthConnected: true })}>
          Authorize Vyb
        </PillButton>
      </View>
    </View>
  );
}

