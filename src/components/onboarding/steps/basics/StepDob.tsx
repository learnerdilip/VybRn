import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { VybPrompt, TextField } from '@/components/onboarding';
import { PillButton } from '@/components/shell/PillButton';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepDobProps {
  initialDob?: { d?: string; m?: string; y?: string };
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepDob({ initialDob, next }: StepDobProps) {
  const [d, setD] = useState(initialDob?.d || '');
  const [m, setM] = useState(initialDob?.m || '');
  const [y, setY] = useState(initialDob?.y || '');

  const isComplete = d.length > 0 && m.length > 0 && y.length === 4;
  const age = isComplete ? new Date().getFullYear() - Number(y) : 0;
  const isUnderage = isComplete && age < 21;

  return (
    <View style={styles.stepInner}>
      <VybPrompt question="When's your birthday?" helper="You must be at least 21 years old." />
      <View style={styles.dobRow}>
        <View style={styles.dobBox}>
          <TextField
            label="Day"
            value={d}
            onChange={(v) => setD(v.replace(/\D/g, '').slice(0, 2))}
            placeholder="14"
            keyboardType="numeric"
            autoFocus
          />
        </View>
        <View style={styles.dobBox}>
          <TextField
            label="Month"
            value={m}
            onChange={(v) => setM(v.replace(/\D/g, '').slice(0, 2))}
            placeholder="07"
            keyboardType="numeric"
          />
        </View>
        <View style={[styles.dobBox, { flex: 1.4 }]}>
          <TextField
            label="Year"
            value={y}
            onChange={(v) => setY(v.replace(/\D/g, '').slice(0, 4))}
            placeholder="1995"
            keyboardType="numeric"
          />
        </View>
      </View>

      {isUnderage && (
        <Text style={styles.errorText}>Vyb is for members 21 and above.</Text>
      )}

      <View style={styles.bottomCta}>
        <PillButton
          disabled={!isComplete || isUnderage}
          onPress={() => next({ dob: { d, m, y } })}
        >
          Next
        </PillButton>
      </View>
    </View>
  );
}

