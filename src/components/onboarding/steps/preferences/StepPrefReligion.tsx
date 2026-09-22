import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { prefReligionOptions } from '@/data/onboardingData';
import { OnboardingData, PartnerPrefs } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepPrefReligionProps {
  prefs: PartnerPrefs;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPrefReligion({ prefs, next }: StepPrefReligionProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt question="Which religion would you want them to be?" />
      <Chips
        options={prefReligionOptions}
        value={prefs.religion}
        onPick={(val) =>
          next({
            partnerPrefs: { ...prefs, religion: val },
          })
        }
      />
    </View>
  );
}

