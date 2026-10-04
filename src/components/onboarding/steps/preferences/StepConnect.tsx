import React from 'react';
import { View, Text } from 'react-native';
import { VybPrompt } from '@/components/onboarding';
import { PillButton } from '@/components/shell/PillButton';
import { OnboardingData, PartnerPrefs } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';
import { toUpdatePreferencesRequest } from '@/lib/onboardingToApi';
import { usersApi } from '@/services/api';
import { authService } from '@/services/authService';

interface StepConnectProps {
  data: OnboardingData;
  prefs: PartnerPrefs;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepConnect({ data, prefs, next }: StepConnectProps) {
  async function handleNext() {
    // Milestone sync — all preferences collected, push to backend
    try {
      if (await authService.isAuthenticated()) {
        usersApi.updatePartnerPreferences(
          toUpdatePreferencesRequest(data.partnerPrefs ?? {})
        ).catch(() => { });
      }
    } catch { /* silent */ }
    next();
  }

  return (
    <View style={styles.stepInner}>
      <VybPrompt
        line="Preferences locked."
        question="You've told me what matters."
        helper="I'll strictly filter out anyone who doesn't meet these."
      />
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Your Must-Haves</Text>
        <Text style={styles.summaryItem}>• Age: {prefs.ageMin}–{prefs.ageMax}</Text>
        <Text style={styles.summaryItem}>• Location: {prefs.city}</Text>
        <Text style={styles.summaryItem}>• Education: {prefs.education}</Text>
        <Text style={styles.summaryItem}>• Diet: {prefs.diet}</Text>
        <Text style={styles.summaryItem}>• Religion: {prefs.religion}</Text>
      </View>
      <View style={styles.bottomCta}>
        <PillButton onPress={handleNext}>Looks good</PillButton>
      </View>
    </View>
  );
}
