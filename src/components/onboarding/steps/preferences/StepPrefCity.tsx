import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { prefRelocateOptions } from '@/data/onboardingData';
import { OnboardingData, PartnerPrefs } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepPrefCityProps {
  prefs: PartnerPrefs;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPrefCity({ prefs, next }: StepPrefCityProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt question="Where should they be located?" />
      <Chips
        options={prefRelocateOptions}
        value={prefs.city}
        onPick={(val) =>
          next({
            partnerPrefs: { ...prefs, city: val },
          })
        }
        columns
      />
    </View>
  );
}

