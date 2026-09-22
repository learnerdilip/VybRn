import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OnboardingHeader } from '@/components/onboarding';
import {
  StepLogin,
  StepContent,
  useOnboardingNav,
  stageLabel,
  isDarkStep,
  onboardingStyles as styles,
} from '@/components/onboarding/steps';
import { useOnboarding } from '@/hooks/useOnboarding';
import { colors } from '@/theme/colors';

export default function OnboardingScreen() {
  const router = useRouter();
  const { data, set } = useOnboarding();
  const { step, progressPercent, currentIndex, back, next, jump } = useOnboardingNav(data, set);

  if (step === 'login') {
    return <StepLogin set={set} jump={jump} />;
  }

  const isDark = isDarkStep(step);

  return (
    <View style={[styles.container, { backgroundColor: isDark ? colors.ink : colors.background }]}>
      <SafeAreaView style={styles.flexOne} edges={['top', 'bottom']}>
        <OnboardingHeader
          percent={progressPercent}
          onBack={currentIndex > 0 ? back : undefined}
          dark={isDark}
          step={stageLabel(step)}
        />
        <View style={styles.stepContent}>
          <StepContent
            step={step}
            data={data}
            set={set}
            next={next}
            jump={jump}
            router={router}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}
