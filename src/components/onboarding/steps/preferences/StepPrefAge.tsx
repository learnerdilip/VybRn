import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { VybPrompt } from '@/components/onboarding';
import { PillButton } from '@/components/shell/PillButton';
import { OnboardingData, PartnerPrefs } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepPrefAgeProps {
  prefs: PartnerPrefs;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPrefAge({ prefs, next }: StepPrefAgeProps) {
  const [minA, setMinA] = useState(prefs.ageMin || 24);
  const [maxA, setMaxA] = useState(prefs.ageMax || 32);

  return (
    <View style={styles.stepInner}>
      <VybPrompt question="What age range should they be in?" />
      <View style={styles.rangeDisplay}>
        <Text style={styles.rangeText}>{minA} to {maxA} years</Text>
      </View>
      <View style={styles.rangePickers}>
        <View style={styles.rangeCol}>
          <Text style={styles.rangeLabel}>Min age</Text>
          <View style={styles.rangeStepper}>
            <TouchableOpacity
              onPress={() => setMinA((v) => Math.max(21, v - 1))}
              style={styles.stepperBtn}
            >
              <Text style={styles.stepperBtnText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.stepperVal}>{minA}</Text>
            <TouchableOpacity
              onPress={() => setMinA((v) => Math.min(maxA, v + 1))}
              style={styles.stepperBtn}
            >
              <Text style={styles.stepperBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.rangeCol}>
          <Text style={styles.rangeLabel}>Max age</Text>
          <View style={styles.rangeStepper}>
            <TouchableOpacity
              onPress={() => setMaxA((v) => Math.max(minA, v - 1))}
              style={styles.stepperBtn}
            >
              <Text style={styles.stepperBtnText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.stepperVal}>{maxA}</Text>
            <TouchableOpacity
              onPress={() => setMaxA((v) => Math.min(50, v + 1))}
              style={styles.stepperBtn}
            >
              <Text style={styles.stepperBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.bottomCta}>
        <PillButton
          onPress={() =>
            next({
              partnerPrefs: {
                ...prefs,
                ageMin: minA,
                ageMax: maxA,
              },
            })
          }
        >
          Next
        </PillButton>
      </View>
    </View>
  );
}

