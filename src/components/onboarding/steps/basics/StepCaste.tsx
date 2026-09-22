import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { casteImportanceOptions } from '@/data/onboardingData';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepCasteProps {
  casteImportance?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepCaste({ casteImportance, next }: StepCasteProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt
        question="Does caste or community matter to you in a match?"
        helper="Totally your call — Vyb works with or without this."
      />
      <Chips
        options={casteImportanceOptions}
        value={casteImportance}
        onPick={(val) => next({ casteImportance: val })}
        columns
      />
    </View>
  );
}

