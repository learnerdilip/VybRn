import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { colors } from '@/theme/colors';
import { OnboardingData } from '@/types/onboarding';
import { Step } from '../types';
import { onboardingStyles as styles } from '../styles';

interface StepVerifyScanProps {
  set: (patch: Partial<OnboardingData>) => void;
  jump: (step: Step) => void;
}

export function StepVerifyScan({ set, jump }: StepVerifyScanProps) {
  const [phase, setPhase] = useState(0);
  const phases = ['Hold still...', 'Scanning face...', 'Matching with your photos...'];

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 900);
    const t2 = setTimeout(() => setPhase(2), 1900);
    const t3 = setTimeout(() => {
      set({ verified: true });
      jump('verifyDone');
    }, 3000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [set, jump]);

  return (
    <View style={[styles.stepInner, styles.centerContent]}>
      <View style={styles.scanReticle}>
        <View style={styles.scanReticleInner} />
        <ActivityIndicator size="large" color={colors.sun} style={styles.scanIndicator} />
      </View>
      <Text style={styles.scanTitle}>{phases[phase]}</Text>
      <Text style={styles.scanSubtitle}>Center your face in the circle</Text>
    </View>
  );
}

