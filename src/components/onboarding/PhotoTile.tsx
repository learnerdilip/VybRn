import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '@/theme/colors';

interface PhotoTileProps {
  tint: 'coral' | 'violet' | 'sun';
  label?: string;
  style?: ViewStyle;
}

export function PhotoTile({ tint, label, style }: PhotoTileProps) {
  const getTintBg = () => {
    switch (tint) {
      case 'coral':
        return 'rgba(235, 94, 85, 0.15)';
      case 'violet':
        return 'rgba(124, 92, 191, 0.15)';
      case 'sun':
        return 'rgba(244, 162, 97, 0.25)';
    }
  };

  const getAccentBg = () => {
    switch (tint) {
      case 'coral':
        return 'rgba(235, 94, 85, 0.6)';
      case 'violet':
        return 'rgba(124, 92, 191, 0.6)';
      case 'sun':
        return 'rgba(244, 162, 97, 0.7)';
    }
  };

  return (
    <View style={[styles.tile, { backgroundColor: getTintBg() }, style]}>
      <View style={[styles.circleOrb, { backgroundColor: getAccentBg() }]} />
      <View style={styles.avatarHead} />
      {label && (
        <Text numberOfLines={1} style={styles.label}>
          {label}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    position: 'relative',
    height: 110,
    borderRadius: 16,
    overflow: 'hidden',
    padding: 8,
    justifyContent: 'flex-end',
  },
  circleOrb: {
    position: 'absolute',
    top: -24,
    right: -16,
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarHead: {
    position: 'absolute',
    bottom: 24,
    left: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(27, 26, 46, 0.5)',
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.foreground,
  },
});
