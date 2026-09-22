import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { prefChildrenOptions } from '@/data/onboardingData';
import { OnboardingData, PartnerPrefs } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepPrefChildrenProps {
  prefs: PartnerPrefs;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPrefChildren({ prefs, next }: StepPrefChildrenProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt question="Where do you stand on children?" />
      <Chips
        options={prefChildrenOptions}
        value={prefs.children}
        onPick={(val) =>
          next({
            partnerPrefs: { ...prefs, children: val },
          })
        }
        columns
      />
    </View>
  );
}

