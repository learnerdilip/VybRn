import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { VybPrompt, OtpBoxes } from '@/components/onboarding';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';
import { authService } from '@/services/authService';
import { usersApi } from '@/services/api';
import { onboardingService } from '@/services/onboardingService';
import { toOnboardingDataFromProfile } from '@/lib/onboardingToApi';

interface StepOtpProps {
  data: OnboardingData;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepOtp({ data, next }: StepOtpProps) {
  const router = useRouter();
  const dest = data.authMethod === 'phone' ? `+91 ${data.phone}` : data.email;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleComplete(code: string) {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const phone = `+91${(data.phone ?? '').replace(/\D/g, '')}`;
      const res = await authService.verifyOtp(phone, code);

      // If user is returning or not marked as new, check if they already have an existing profile
      const isNew = res.data?.isNewUser;
      if (isNew === false || isNew === undefined) {
        try {
          const profileRes = await usersApi.getMyProfile();
          if (profileRes.data && !profileRes.data.isFallback && profileRes.data.firstName) {
            const profilePatch = toOnboardingDataFromProfile(profileRes.data);
            onboardingService.updateData({
              ...profilePatch,
              phone: data.phone,
              otpCode: code,
            });
            onboardingService.clearSavedStep();
            router.replace('/(tabs)/home');
            return;
          }
        } catch {
          // If profile fetch fails, continue onboarding flow
        }
      }

      // Tokens stored by authService — advance to next step for new user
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

