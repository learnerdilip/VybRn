import React, { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { VybPrompt, TextField, Chips } from '@/components/onboarding';
import { PillButton } from '@/components/shell/PillButton';
import { rashiOptions, manglikOptions } from '@/data/onboardingData';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepBirthDetailsProps {
  data: OnboardingData;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepBirthDetails({ data, next }: StepBirthDetailsProps) {
  const [bPlace, setBPlace] = useState(data.birthPlace || '');
  const [rashi, setRashi] = useState(data.rashi || '');
  const [nakshatra] = useState(data.nakshatra || '');
  const [manglik, setManglik] = useState(data.manglik || 'No');

  return (
    <View style={styles.stepInner}>
      <VybPrompt
        question="Birth details for horoscope"
        helper="Optional details to match your chart."
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.formScroll}>
        <TextField
          label="Birth City"
          value={bPlace}
          onChange={setBPlace}
          placeholder="e.g. Pune"
        />
        <View style={styles.fieldGap} />
        <Text style={styles.subLabel}>Rashi (Moon Sign)</Text>
        <Chips options={rashiOptions.slice(0, 6)} value={rashi} onPick={setRashi} />
        <View style={styles.fieldGap} />
        <Text style={styles.subLabel}>Manglik Status</Text>
        <Chips options={manglikOptions} value={manglik} onPick={setManglik} />
      </ScrollView>
      <View style={styles.bottomCta}>
        <PillButton
          onPress={() =>
            next({
              birthPlace: bPlace,
              rashi,
              nakshatra,
              manglik,
            })
          }
        >
          Next
        </PillButton>
      </View>
    </View>
  );
}

