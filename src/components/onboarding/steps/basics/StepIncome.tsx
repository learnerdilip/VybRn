import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { incomeOptions } from '@/data/onboardingData';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepIncomeProps {
  income?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepIncome({ income, next }: StepIncomeProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt
        question="Which bracket does your annual income fall in?"
        helper="Never displayed on your profile — helps me set expectations honestly."
      />
      <Chips
        options={incomeOptions}
        value={income}
        onPick={(val) => next({ income: val })}
        columns
      />
    </View>
  );
}

