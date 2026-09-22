import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { prefDietOptions } from '@/data/onboardingData';
import { OnboardingData, PartnerPrefs } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepPrefDietProps {
  prefs: PartnerPrefs;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPrefDiet({ prefs, next }: StepPrefDietProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt question="How would you want them to eat?" />
      <Chips
        options={prefDietOptions}
        value={prefs.diet}
        onPick={(val) =>
          next({
            partnerPrefs: { ...prefs, diet: val },
          })
        }
        columns
      />
    </View>
  );
}

