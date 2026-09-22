import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { motherTongueOptions } from '@/data/onboardingData';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepMotherTongueProps {
  motherTongue?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepMotherTongue({ motherTongue, next }: StepMotherTongueProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt question="What's your mother tongue?" />
      <Chips
        options={motherTongueOptions}
        value={motherTongue}
        onPick={(val) => next({ motherTongue: val })}
      />
    </View>
  );
}

