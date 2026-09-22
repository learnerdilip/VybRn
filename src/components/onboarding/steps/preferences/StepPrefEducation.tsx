import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { prefEducationOptions } from '@/data/onboardingData';
import { OnboardingData, PartnerPrefs } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepPrefEducationProps {
  prefs: PartnerPrefs;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPrefEducation({ prefs, next }: StepPrefEducationProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt question="What's the minimum education you'd want?" />
      <Chips
        options={prefEducationOptions}
        value={prefs.education}
        onPick={(val) =>
          next({
            partnerPrefs: { ...prefs, education: val },
          })
        }
        columns
      />
    </View>
  );
}

