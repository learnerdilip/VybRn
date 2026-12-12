import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Sparkles, Camera } from 'lucide-react-native';
import { PillButton } from '@/components/shell/PillButton';
import { providerCopy } from '@/data/onboardingData';
import { colors } from '@/theme/colors';
import { OnboardingData } from '@/types/onboarding';
import { onboardingStyles as styles } from '../styles';
import { signInWithGoogle } from '@/services/googleAuth';
import { authService } from '@/services/authService';
import { usersApi } from '@/services/api';
import { onboardingService } from '@/services/onboardingService';
import { toOnboardingDataFromProfile } from '@/lib/onboardingToApi';

interface StepOAuthProps {
  data: OnboardingData;
  next: (patch?: Partial<OnboardingData>) => void;
}

export function StepOAuth({ data, next }: StepOAuthProps) {
  const router = useRouter();
  const provider = data.authMethod === 'instagram' ? 'instagram' : 'google';
  const info = providerCopy[provider];

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAuthorize() {
    if (loading) return;

    if (provider !== 'google') {
      next({ oauthConnected: true });
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const googleResult = await signInWithGoogle();
      if (googleResult.cancelled) {
        return;
      }

      const authRes = await authService.googleLogin(googleResult.idToken);

      // If returning user already has a profile on the backend, restore it and go straight to Home
      const isNew = authRes.data?.isNewUser;
      if (isNew === false || isNew === undefined) {
        try {
          const profileRes = await usersApi.getMyProfile();
          if (profileRes.data && !profileRes.data.isFallback && profileRes.data.firstName) {
            const profilePatch = toOnboardingDataFromProfile(profileRes.data);
            onboardingService.updateData({
              ...profilePatch,
              authMethod: 'google',
              oauthConnected: true,
              email: googleResult.user.email || profilePatch.email,
            });
            onboardingService.clearSavedStep();
            router.replace('/(tabs)/home');
            return;
          }
        } catch {
          // If profile fetch fails, continue into onboarding
        }
      }

      next({
        oauthConnected: true,
        email: googleResult.user.email,
        ...(googleResult.user.firstName ? { firstName: googleResult.user.firstName } : {}),
        ...(googleResult.user.lastName ? { lastName: googleResult.user.lastName } : {}),
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Google Sign-In failed. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.stepInner, styles.centerContent]}>
      <View style={styles.oauthIconCircle}>
        {provider === 'google' ? (
          <Sparkles size={32} color={colors.sun} />
        ) : (
          <Camera size={32} color={colors.coral} />
        )}
      </View>
      <Text style={styles.oauthTitle}>Continue with {info.name}</Text>
      <Text style={styles.oauthSubtitle}>{info.blurb}</Text>
      {error ? (
        <Text
          style={{
            color: colors.coralSoft,
            marginTop: 12,
            textAlign: 'center',
            fontSize: 13,
            lineHeight: 18,
          }}
        >
          {error}
        </Text>
      ) : null}
      <View style={[styles.bottomCta, { width: '100%' }]}>
        <PillButton onPress={handleAuthorize} disabled={loading}>
          {loading ? 'Signing in…' : 'Authorize Vyb'}
        </PillButton>
      </View>
    </View>
  );
}


