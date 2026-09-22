import React, { useState } from 'react';
import { View } from 'react-native';
import { VybPrompt, TextField } from '@/components/onboarding';
import { PillButton } from '@/components/shell/PillButton';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepProfessionProps {
  initialProfession?: string;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepProfession({ initialProfession, next }: StepProfessionProps) {
  const [prof, setProf] = useState(initialProfession || '');
  return (
    <View style={styles.stepInner}>
      <VybPrompt
        question="What do you do for work?"
        helper="e.g. Product Manager at FinTech, Architect, Doctor."
      />
      <TextField
        value={prof}
        onChange={setProf}
        placeholder="Your profession"
        autoFocus
      />
      <View style={styles.bottomCta}>
        <PillButton
          disabled={prof.trim().length === 0}
          onPress={() => next({ profession: prof.trim() })}
        >
          Next
        </PillButton>
      </View>
    </View>
  );
}

