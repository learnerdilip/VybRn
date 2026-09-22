import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { educationOptions } from '@/data/onboardingData';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepEducationProps {
  education?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepEducation({ education, next }: StepEducationProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt question="How far did you study?" />
      <Chips
        options={educationOptions}
        value={education}
        onPick={(val) => next({ education: val })}
        columns
      />
    </View>
  );
}

