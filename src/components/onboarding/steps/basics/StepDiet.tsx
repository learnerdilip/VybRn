import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { dietOptions } from '@/data/onboardingData';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepDietProps {
  diet?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepDiet({ diet, next }: StepDietProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt question="How do you eat?" />
      <Chips
        options={dietOptions}
        value={diet}
        onPick={(val) => next({ diet: val })}
        columns
      />
    </View>
  );
}

