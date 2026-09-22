import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { horoscopeImportanceOptions } from '@/data/onboardingData';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepHoroscopeProps {
  horoscopeImportance?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepHoroscope({ horoscopeImportance, next }: StepHoroscopeProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt
        question="Is horoscope matching important to you?"
        helper="Totally your call — Vyb works with or without Kundli / Porutham."
      />
      <Chips
        options={horoscopeImportanceOptions}
        value={horoscopeImportance}
        onPick={(val) => next({ horoscopeImportance: val })}
        columns
      />
    </View>
  );
}

