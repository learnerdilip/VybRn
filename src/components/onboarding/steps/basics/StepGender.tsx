import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { genderOptions } from '@/data/onboardingData';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepGenderProps {
  gender?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepGender({ gender, next }: StepGenderProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt
        line="Now the quick stuff, one thing at a time."
        question="How do you describe yourself?"
      />
      <Chips
        options={genderOptions}
        value={gender}
        onPick={(val) => next({ gender: val })}
        columns
      />
    </View>
  );
}

