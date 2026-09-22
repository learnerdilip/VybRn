import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { VybPrompt } from '@/components/onboarding';
import { PillButton } from '@/components/shell/PillButton';
import { cmToFtIn } from '@/services/onboardingService';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepHeightProps {
  initialCm?: number;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepHeight({ initialCm, next }: StepHeightProps) {
  const [cm, setCm] = useState(initialCm || 172);
  return (
    <View style={styles.stepInner}>
      <VybPrompt question="How tall are you?" />
      <View style={styles.heightDisplay}>
        <Text style={styles.heightPrimary}>{cmToFtIn(cm)}</Text>
        <Text style={styles.heightSecondary}>{cm} cm</Text>
      </View>

      <View style={styles.heightControls}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setCm((v) => Math.max(140, v - 1))}
          style={styles.heightStepBtn}
        >
          <Text style={styles.heightStepBtnText}>-</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setCm((v) => Math.min(215, v + 1))}
          style={styles.heightStepBtn}
        >
          <Text style={styles.heightStepBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.heightQuickChips}>
        {[158, 165, 172, 178, 183, 188].map((val) => (
          <TouchableOpacity
            key={val}
            activeOpacity={0.8}
            onPress={() => setCm(val)}
            style={[
              styles.heightChip,
              cm === val && styles.heightChipSelected,
            ]}
          >
            <Text
              style={[
                styles.heightChipText,
                cm === val && styles.heightChipTextSelected,
              ]}
            >
              {cmToFtIn(val)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.bottomCta}>
        <PillButton onPress={() => next({ heightCm: cm })}>Next</PillButton>
      </View>
    </View>
  );
}

