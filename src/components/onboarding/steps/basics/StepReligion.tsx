import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { religionOptions } from '@/data/onboardingData';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepReligionProps {
  religion?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepReligion({ religion, next }: StepReligionProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt question="What's your religion?" />
      <Chips
        options={religionOptions}
        value={religion}
        onPick={(val) => next({ religion: val })}
      />
    </View>
  );
}

