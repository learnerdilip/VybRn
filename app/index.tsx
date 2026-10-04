import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { welcomeSlides } from '@/data/matchData';
import { PillButton } from '@/components/shell/PillButton';
import { colors, gradients } from '@/theme/colors';
import { authService } from '@/services/authService';
import { onboardingService } from '@/services/onboardingService';

const { width } = Dimensions.get('window');

const slideImages = [
  require('@/../assets/images/feed/feed-w1.jpg'),
  require('@/../assets/images/feed/feed-m2.jpg'),
  require('@/../assets/images/feed/feed-w3.jpg'),
];

export default function WelcomeScreen() {
  const router = useRouter();
  const [showSplash, setShowSplash] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(async () => {
      // Check auth during the splash window — no extra delay for the user
      try {
        const authenticated = await authService.isAuthenticated();
        if (authenticated) {
          const savedStep = onboardingService.getSavedStep();
          if (savedStep) {
            // Mid-onboarding resume: go to onboarding (step is restored by useOnboardingNav)
            router.replace('/onboarding');
          } else {
            // Fully onboarded: skip welcome & go straight to home
            router.replace('/(tabs)/home');
          }
          return;
        }
      } catch { /* no token or network issue — show welcome slides */ }
      setShowSplash(false);
    }, 1600);
    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return (
      <LinearGradient
        colors={gradients.vyb}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.splashContainer}
      >
        <Text style={styles.splashTitle}>Vyb</Text>
        <Text style={styles.splashSubtitle}>VYBMATCH.AI</Text>
      </LinearGradient>
    );
  }

  const slide = welcomeSlides[currentIndex] ?? welcomeSlides[0];
  const isLast = currentIndex === welcomeSlides.length - 1;
  const currentImage = slideImages[currentIndex] ?? slideImages[0];

  const handleNext = () => {
    if (isLast) {
      router.push('/onboarding');
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handleSkip = () => {
    router.push('/onboarding');
  };

  return (
    <SafeAreaView style={styles.safeContainer} edges={['top', 'bottom']}>
      {/* Top Bar */}
      <View style={styles.header}>
        <Text style={styles.logoText}>Vyb</Text>
        <TouchableOpacity onPress={handleSkip} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      {/* Slide Content */}
      <View style={styles.slideBody}>
        {/* Photo Container */}
        <View style={styles.photoWrapper}>
          <View
            style={[
              styles.photoBackdrop,
              slide.tint === 'coral' && styles.tintCoral,
              slide.tint === 'violet' && styles.tintViolet,
              slide.tint === 'sun' && styles.tintSun,
            ]}
          />
          <Image source={currentImage} style={styles.photoImage} resizeMode="cover" />
          <View
            style={[
              styles.cornerBadge,
              slide.tint === 'coral' && { backgroundColor: colors.violet },
              slide.tint === 'violet' && { backgroundColor: colors.sun },
              slide.tint === 'sun' && { backgroundColor: colors.coral },
            ]}
          />
          <View style={styles.smallOrb} />
        </View>

        {/* Text */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.body}>{slide.body}</Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        {/* Indicators */}
        <View style={styles.dotsRow}>
          {welcomeSlides.map((_, idx) => (
            <View
              key={idx}
              style={[
                styles.dot,
                idx === currentIndex ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        <PillButton onPress={handleNext}>
          {isLast ? 'Get started' : 'Next'}
        </PillButton>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashTitle: {
    fontSize: 64,
    fontWeight: '900',
    color: colors.white,
    letterSpacing: -1.5,
  },
  splashSubtitle: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 3,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  safeContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  logoText: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.coral,
    letterSpacing: -0.5,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMuted,
  },
  slideBody: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  photoWrapper: {
    alignSelf: 'center',
    width: Math.min(width - 64, 320),
    height: Math.min(width - 64, 320) * 1.15,
    borderRadius: 28,
    position: 'relative',
    marginBottom: 28,
  },
  photoBackdrop: {
    position: 'absolute',
    top: -6,
    left: -6,
    right: -6,
    bottom: -6,
    borderRadius: 32,
    transform: [{ rotate: '2deg' }],
  },
  tintCoral: {
    backgroundColor: 'rgba(235, 94, 85, 0.2)',
  },
  tintViolet: {
    backgroundColor: 'rgba(124, 92, 191, 0.2)',
  },
  tintSun: {
    backgroundColor: 'rgba(244, 162, 97, 0.3)',
  },
  photoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 26,
    borderWidth: 2,
    borderColor: colors.card,
  },
  cornerBadge: {
    position: 'absolute',
    bottom: -10,
    right: -10,
    width: 50,
    height: 50,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: colors.background,
  },
  smallOrb: {
    position: 'absolute',
    top: 24,
    left: -8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.coral,
    borderWidth: 3,
    borderColor: colors.background,
  },
  textContainer: {
    marginTop: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.foreground,
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  body: {
    marginTop: 10,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 8,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginBottom: 20,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.coral,
  },
  dotInactive: {
    width: 6,
    backgroundColor: colors.border,
  },
});
