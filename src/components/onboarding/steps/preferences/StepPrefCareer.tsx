import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { prefCareerOptions } from '@/data/onboardingData';
import { OnboardingData, PartnerPrefs } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepPrefCareerProps {
  prefs: PartnerPrefs;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPrefCareer({ prefs, next }: StepPrefCareerProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt question="Does their career and ambition matter to you?" />
      <Chips
        options={prefCareerOptions}
        value={prefs.career}
        onPick={(val) =>
          next({
            partnerPrefs: { ...prefs, career: val },
          })
        }
        columns
      />
    </View>
  );
}

