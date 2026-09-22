import React from 'react';
import { View } from 'react-native';
import { VybPrompt, Chips } from '@/components/onboarding';
import { prefCommunityOptions } from '@/data/onboardingData';
import { OnboardingData, PartnerPrefs } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepPrefCommunityProps {
  prefs: PartnerPrefs;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPrefCommunity({ prefs, next }: StepPrefCommunityProps) {
  return (
    <View style={styles.stepInner}>
      <VybPrompt
        question="Any community preference?"
        helper="Plenty of people say 'No preference' here — that's fine by me."
      />
      <Chips
        options={prefCommunityOptions}
        value={prefs.community}
        onPick={(val) =>
          next({
            partnerPrefs: { ...prefs, community: val },
          })
        }
      />
    </View>
  );
}

