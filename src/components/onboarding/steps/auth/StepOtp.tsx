import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { VybPrompt, OtpBoxes } from '@/components/onboarding';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';
import { authService } from '@/services/authService';

interface StepOtpProps {
  data: OnboardingData;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepOtp({ data, next }: StepOtpProps) {
  const dest = data.authMethod === 'phone' ? `+91 ${data.phone}` : data.email;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleComplete(code: string) {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const phone = `+91${(data.phone ?? '').replace(/\D/g, '')}`;
      await authService.verifyOtp(phone, code);
      // Tokens stored by authService — advance to next step
      next({ otpCode: code });
    } catch (err: unknown) {
      // If backend is unavailable, fall through in demo mode
      const status = (err as { status?: number })?.status;
      if (status === 400 || status === 422) {
        setError('Incorrect code. Please try again.');
        setLoading(false);
        return;
      }
      // Network error or 5xx — continue anyway (demo mode)
      next({ otpCode: code });
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.stepInner}>
      <VybPrompt
        question="Enter the 6-digit code"
        helper={`Sent to ${dest}. In this demo, entering any 6 digits will work.`}
      />
      <OtpBoxes onComplete={handleComplete} />
      {error ? <Text style={{ color: 'red', marginTop: 8, textAlign: 'center' }}>{error}</Text> : null}
      {loading ? <Text style={{ color: '#888', marginTop: 8, textAlign: 'center' }}>Verifying…</Text> : null}
    </View>
  );
}

