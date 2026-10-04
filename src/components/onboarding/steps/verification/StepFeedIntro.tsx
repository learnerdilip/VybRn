import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { PillButton } from '@/components/shell/PillButton';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';
import { toUpdateProfileRequest, toUpdatePreferencesRequest } from '@/lib/onboardingToApi';
import { usersApi } from '@/services/api';
import { authService } from '@/services/authService';
import { onboardingService } from '@/services/onboardingService';

interface StepFeedIntroProps {
  data: OnboardingData;
  router: ReturnType<typeof useRouter>;
}

export function StepFeedIntro({ data, router }: StepFeedIntroProps) {
  const [syncing, setSyncing] = useState(false);

  async function handleStart() {
    setSyncing(true);
    // Final catch-all sync — ensures both profile and prefs are on the backend
    try {
      if (await authService.isAuthenticated()) {
        await Promise.allSettled([
          usersApi.updateMyProfile(toUpdateProfileRequest(data)),
          usersApi.updatePartnerPreferences(toUpdatePreferencesRequest(data.partnerPrefs ?? {})),
        ]);
      }
    } catch { /* silent */ }

    // Clear the saved step — onboarding is complete
    onboardingService.clearSavedStep();
    setSyncing(false);
    router.push('/trial');
  }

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
        <PillButton onPress={handleStart} disabled={syncing}>
          {syncing ? 'Setting up…' : 'Start my 7-day trial'}
        </PillButton>
      </View>
    </View>
  );
}
