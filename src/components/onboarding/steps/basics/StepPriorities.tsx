import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { VybPrompt } from '@/components/onboarding';
import { PillButton } from '@/components/shell/PillButton';
import { partnerPriorityOptions } from '@/data/onboardingData';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepPrioritiesProps {
  initialPriorities?: string[];
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPriorities({ initialPriorities, next }: StepPrioritiesProps) {
  const [selected, setSelected] = useState<string[]>(initialPriorities || []);
  const toggle = (item: string) => {
    if (selected.includes(item)) {
      setSelected(selected.filter((x) => x !== item));
    } else if (selected.length < 3) {
      setSelected([...selected, item]);
    }
  };
  return (
    <View style={styles.stepInner}>
      <VybPrompt
        line="Everyone weights these differently."
        question="Pick the top 3 things that matter to you in marriage."
        helper={`Selected ${selected.length} of 3.`}
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
        <View style={styles.chipGrid}>
          {partnerPriorityOptions.map((opt) => {
            const isPicked = selected.includes(opt);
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
      </ScrollView>
      <View style={styles.bottomCta}>
        <PillButton
          disabled={selected.length === 0}
          onPress={() => next({ priorities: selected })}
        >
          Continue
        </PillButton>
      </View>
    </View>
  );
}

