import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { familyTypeOptions } from '@/data/onboardingData';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepFamilyTypeProps {
  familyType?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepFamilyType({ familyType, next }: StepFamilyTypeProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt question="Nuclear family or joint?" />
      <Chips
        options={familyTypeOptions}
        value={familyType}
        onPick={(val) => next({ familyType: val })}
        columns
      />
    </View>
  );
}

