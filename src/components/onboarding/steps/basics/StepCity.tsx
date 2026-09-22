import React from 'react';
import { View } from 'react-native';
import { VybPrompt, SearchSelect } from '@/components/onboarding';
import { cityOptions } from '@/data/onboardingData';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepCityProps {
  city?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepCity({ city, next }: StepCityProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt question="Where do you live right now?" />
      <SearchSelect
        options={cityOptions}
        value={city}
        onPick={(c) => next({ city: c })}
        placeholder="Search your city"
      />
    </View>
  );
}

