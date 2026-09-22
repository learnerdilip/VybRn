import React, { useState } from 'react';
import { View } from 'react-native';
import { VybPrompt, TextField } from '@/components/onboarding';
import { PillButton } from '@/components/shell/PillButton';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepEmailProps {
  initialEmail?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepEmail({ initialEmail, next }: StepEmailProps) {
  const [emailVal, setEmailVal] = useState(initialEmail || '');
  const isValid = (emailVal || '').includes('@') && (emailVal || '').includes('.');
  return (
    <View style={styles.stepInner}>
      <VybPrompt
        question="What's your email?"
        helper="We'll send a 6-digit sign-in code."
      />
      <TextField
        value={emailVal}
        onChange={setEmailVal}
        placeholder="you@domain.com"
        keyboardType="email-address"
        autoFocus
      />
      <View style={styles.bottomCta}>
        <PillButton disabled={!isValid} onPress={() => next({ email: emailVal })}>
          Continue
        </PillButton>
      </View>
    </View>
  );
}

