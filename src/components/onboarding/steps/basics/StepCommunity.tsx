import React from 'react';
import { View } from 'react-native';
import { VybPrompt, SearchSelect } from '@/components/onboarding';
import { communityOptions } from '@/data/onboardingData';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepCommunityProps {
  community?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepCommunity({ community, next }: StepCommunityProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt question="Which community or sub-community?" />
      <SearchSelect
        options={communityOptions}
        value={community}
        onPick={(c) => next({ community: c })}
        placeholder="Search community"
      />
    </View>
  );
}

