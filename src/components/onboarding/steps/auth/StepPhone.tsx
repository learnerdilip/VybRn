import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { VybPrompt, TextField } from '@/components/onboarding';
import { PillButton } from '@/components/shell/PillButton';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';
import { authService } from '@/services/authService';

interface StepPhoneProps {
  initialPhone?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPhone({ initialPhone, next }: StepPhoneProps) {
  const [num, setNum] = useState(initialPhone || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleContinue() {
    const phone = `+91${num.replace(/\D/g, '')}`;
    setLoading(true);
    setError(null);
    try {
      await authService.sendOtp(phone);
    } catch {
      // Backend unavailable or error — continue to OTP step anyway (demo mode)
    } finally {
      setLoading(false);
    }
    next({ phone: num });
  }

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
      {error ? <Text style={{ color: 'red', marginTop: 8 }}>{error}</Text> : null}
      <View style={styles.bottomCta}>
        <PillButton
          disabled={(num || '').replace(/\D/g, '').length < 10 || loading}
          onPress={handleContinue}
        >
          {loading ? 'Sending…' : 'Continue'}
        </PillButton>
      </View>
    </View>
  );
}

