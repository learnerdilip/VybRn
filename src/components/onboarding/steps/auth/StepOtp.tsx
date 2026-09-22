import React from 'react';
import { View } from 'react-native';
import { VybPrompt, OtpBoxes } from '@/components/onboarding';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepOtpProps {
  data: OnboardingData;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepOtp({ data, next }: StepOtpProps) {
  const dest = data.authMethod === 'phone' ? `+91 ${data.phone}` : data.email;
  return (
    <View style={styles.stepInner}>
      <VybPrompt
        question="Enter the 6-digit code"
        helper={`Sent to ${dest}. In this demo, entering any 6 digits will work.`}
      />
      <OtpBoxes onComplete={(code) => next({ otpCode: code })} />
    </View>
  );
}

