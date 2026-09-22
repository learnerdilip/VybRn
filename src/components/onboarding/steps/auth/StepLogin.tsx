import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Phone, Mail, Sparkles, Camera } from 'lucide-react-native';
import { colors } from '@/theme/colors';
import { OnboardingData } from '@/types/onboarding';
import { Step } from '../types';
import { onboardingStyles as styles } from '../styles';

interface StepLoginProps {
  set: (patch: Partial<OnboardingData>) => void;
  jump: (step: Step) => void;
}

export function StepLogin({ set, jump }: StepLoginProps) {
  return (
    <View style={[styles.container, { backgroundColor: colors.coral }]}>
      <SafeAreaView style={styles.flexOne} edges={['top', 'bottom']}>
        <View style={styles.loginContent}>
          <Text style={styles.loginLogo}>Vyb</Text>
          <View style={styles.loginHero}>
            <Text style={styles.loginHeroTitle}>Let's find the one.</Text>
            <Text style={styles.loginHeroSubtitle}>
              A matchmaker for a billion Indians — built on how you actually think, feel and connect.
            </Text>
          </View>

          <View style={styles.loginButtons}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                set({ authMethod: 'phone' });
                jump('phone');
              }}
              style={[styles.loginBtn, styles.loginBtnWhite]}
            >
              <Phone size={18} color={colors.ink} />
              <Text style={styles.loginBtnWhiteText}>Continue with phone number</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                set({ authMethod: 'email' });
                jump('email');
              }}
              style={[styles.loginBtn, styles.loginBtnGlass]}
            >
              <Mail size={18} color={colors.white} />
              <Text style={styles.loginBtnGlassText}>Continue with email</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                set({ authMethod: 'google' });
                jump('oauth');
              }}
              style={[styles.loginBtn, styles.loginBtnWhite]}
            >
              <Sparkles size={18} color={colors.ink} />
              <Text style={styles.loginBtnWhiteText}>Continue with Google</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                set({ authMethod: 'instagram' });
                jump('oauth');
              }}
              style={[styles.loginBtn, styles.loginBtnWhite]}
            >
              <Camera size={18} color={colors.ink} />
              <Text style={styles.loginBtnWhiteText}>Continue with Instagram</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.loginTerms}>
            By continuing you agree to Vyb's Terms & Privacy Policy.
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

