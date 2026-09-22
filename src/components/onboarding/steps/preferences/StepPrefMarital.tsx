import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { VybPrompt } from '@/components/onboarding';
import { PillButton } from '@/components/shell/PillButton';
import { prefMaritalOptions } from '@/data/onboardingData';
import { OnboardingData, PartnerPrefs } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepPrefMaritalProps {
  prefs: PartnerPrefs;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPrefMarital({ prefs, next }: StepPrefMaritalProps) {
  const [selectedMarital, setSelectedMarital] = useState<string[]>(
    prefs.maritalStatus || ['Never married']
  );
  const toggle = (val: string) => {
    if (selectedMarital.includes(val)) {
      if (selectedMarital.length > 1) {
        setSelectedMarital(selectedMarital.filter((x) => x !== val));
      }
    } else {
      setSelectedMarital([...selectedMarital, val]);
    }
  };

  return (
    <View style={styles.stepInner}>
      <VybPrompt question="Marital status you're open to?" />
      <View style={styles.columnChips}>
        {prefMaritalOptions.map((opt) => {
          const isPicked = selectedMarital.includes(opt);
          return (
            <TouchableOpacity
              key={opt}
              activeOpacity={0.8}
              onPress={() => toggle(opt)}
              style={[
                styles.choiceChip,
                isPicked ? styles.choiceChipSelected : styles.choiceChipDefault,
              ]}
            >
              <Text
                style={[
                  styles.choiceChipText,
                  isPicked ? styles.choiceChipTextSelected : styles.choiceChipTextDefault,
                ]}
              >
                {opt}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={styles.bottomCta}>
        <PillButton
          onPress={() =>
            next({
              partnerPrefs: {
                ...prefs,
                maritalStatus: selectedMarital,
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

