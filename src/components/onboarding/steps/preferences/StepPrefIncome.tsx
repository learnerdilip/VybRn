import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { prefIncomeOptions } from '@/data/onboardingData';
import { OnboardingData, PartnerPrefs } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepPrefIncomeProps {
  prefs: PartnerPrefs;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPrefIncome({ prefs, next }: StepPrefIncomeProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt
        question="What would you want them to be earning?"
        helper="Never shared with matches — simply keeps introductions realistic."
      />
      <Chips
        options={prefIncomeOptions}
        value={prefs.income}
        onPick={(val) =>
          next({
            partnerPrefs: { ...prefs, income: val },
          })
        }
        columns
      />
    </View>
  );
}

