import React from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { PillButton } from '@/components/shell/PillButton';
import { onboardingStyles as styles } from '../styles';

interface StepFeedIntroProps {
  router: ReturnType<typeof useRouter>;
}

export function StepFeedIntro({ router }: StepFeedIntroProps) {
  return (
    <View style={[styles.stepInner, styles.centerContent]}>
      <View style={styles.feedIntroLogo}>
        <Text style={styles.feedIntroLogoText}>V</Text>
      </View>
      <Text style={styles.interstitialTitle}>You're in. Let's start your journey.</Text>
      <Text style={styles.interstitialSubtitle}>
        Real people, seriously looking. Your 7-day free trial gives you two curated introductions with full compatibility breakdowns.
      </Text>
      <View style={[styles.bottomCta, { width: '100%' }]}>
        <PillButton onPress={() => router.push('/trial')}>
          Start my 7-day trial
        </PillButton>
      </View>
    </View>
  );
}

