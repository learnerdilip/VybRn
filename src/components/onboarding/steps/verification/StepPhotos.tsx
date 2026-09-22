import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Plus, Trash2 } from 'lucide-react-native';
import { VybPrompt, PhotoTile } from '@/components/onboarding';
import { PillButton } from '@/components/shell/PillButton';
import { BottomSheet } from '@/components/shell/BottomSheet';
import { samplePhotos } from '@/data/onboardingData';
import { colors } from '@/theme/colors';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';

interface StepPhotosProps {
  initialPhotos?: string[];
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepPhotos({ initialPhotos, next }: StepPhotosProps) {
  const [photos, setPhotos] = useState<string[]>(initialPhotos || ['p1', 'p2']);
  const [showPicker, setShowPicker] = useState(false);

  const addPhoto = (id: string) => {
    if (!photos.includes(id)) {
      setPhotos([...photos, id]);
    }
    setShowPicker(false);
  };

  const removePhoto = (id: string) => {
    setPhotos(photos.filter((p) => p !== id));
  };

  return (
    <View style={styles.stepInner}>
      <VybPrompt
        question="Add at least 2 photos"
        helper="Clear, natural photos where your face is visible work best."
      />

      <View style={styles.photosGrid}>
        {photos.map((pId) => {
          const photoInfo = samplePhotos.find((p) => p.id === pId);
          return (
            <View key={pId} style={styles.photoGridSlot}>
              <PhotoTile
                tint={photoInfo?.tint || 'coral'}
                label={photoInfo?.label || 'Photo'}
                style={styles.photoTile}
              />
              <TouchableOpacity
                onPress={() => removePhoto(pId)}
                style={styles.photoRemoveBtn}
              >
                <Trash2 size={14} color={colors.white} />
              </TouchableOpacity>
            </View>
          );
        })}

        {photos.length < 6 && (
          <TouchableOpacity
            onPress={() => setShowPicker(true)}
            style={styles.photoAddSlot}
          >
            <Plus size={24} color={colors.coral} />
            <Text style={styles.photoAddText}>Add photo</Text>
          </TouchableOpacity>
        )}
      </View>

      <BottomSheet
        visible={showPicker}
        onClose={() => setShowPicker(false)}
        title="Pick a photo"
      >
        <View style={styles.pickerGrid}>
          {samplePhotos.map((item) => {
            const isSelected = photos.includes(item.id);
            return (
              <TouchableOpacity
                key={item.id}
                disabled={isSelected}
                onPress={() => addPhoto(item.id)}
                style={[
                  styles.pickerTile,
                  isSelected && { opacity: 0.35 },
                ]}
              >
                <PhotoTile tint={item.tint} label={item.label} />
              </TouchableOpacity>
            );
          })}
        </View>
      </BottomSheet>

      <View style={styles.bottomCta}>
        <PillButton
          disabled={photos.length < 2}
          onPress={() => next({ photos })}
        >
          Continue
        </PillButton>
      </View>
    </View>
  );
}

