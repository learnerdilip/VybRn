import React, { useState } from 'react';
import { View } from 'react-native';
import { VybPrompt, TextField } from '@/components/onboarding';
import { PillButton } from '@/components/shell/PillButton';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepNameProps {
  initialName?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepName({ initialName, next }: StepNameProps) {
  const [firstName, setFirstName] = useState(initialName || '');
  return (
    <View style={styles.stepInner}>
      <VybPrompt
        line="Let's make this feel like a conversation."
        question="What should Vyb call you?"
        helper="Your first name will appear on your profile."
      />
      <TextField
        value={firstName}
        onChange={setFirstName}
        placeholder="Your first name"
        autoFocus
      />
      <View style={styles.bottomCta}>
        <PillButton
          disabled={(firstName || '').trim().length < 2}
          onPress={() => next({ firstName: (firstName || '').trim() })}
        >
          Next
        </PillButton>
      </View>
    </View>
  );
}

