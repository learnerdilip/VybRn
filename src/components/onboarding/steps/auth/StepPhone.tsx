import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { VybPrompt, TextField } from '@/components/onboarding';
import { PillButton } from '@/components/shell/PillButton';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepPhoneProps {
  initialPhone?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPhone({ initialPhone, next }: StepPhoneProps) {
  const [num, setNum] = useState(initialPhone || '');
  return (
    <View style={styles.stepInner}>
      <VybPrompt
        question="What's your number?"
        helper="We'll send a 6-digit verification code. No spam, ever."
      />
      <View style={styles.phoneRow}>
        <View style={styles.countryCode}>
          <Text style={styles.countryCodeText}>+91</Text>
        </View>
        <View style={styles.phoneInput}>
          <TextField
            value={num}
            onChange={setNum}
            placeholder="98765 43210"
            keyboardType="phone-pad"
            autoFocus
          />
        </View>
      </View>
      <View style={styles.bottomCta}>
        <PillButton
          disabled={(num || '').replace(/\D/g, '').length < 10}
          onPress={() => next({ phone: num })}
        >
          Continue
        </PillButton>
      </View>
    </View>
  );
}

