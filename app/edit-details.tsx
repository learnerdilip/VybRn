import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { TopBar } from '@/components/shell/TopBar';
import { PillButton } from '@/components/shell/PillButton';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useDemo } from '@/hooks/useDemo';
import {
  cityOptions,
  dietOptions,
  educationOptions,
  familyTypeOptions,
  incomeOptions,
  motherTongueOptions,
  prefCareerOptions,
  prefChildrenOptions,
  prefCommunityOptions,
  prefDietOptions,
  prefEducationOptions,
  prefIncomeOptions,
  prefRelocateOptions,
  prefReligionOptions,
  religionOptions,
} from '@/data/onboardingData';
import { colors } from '@/theme/colors';
import { PartnerPrefs } from '@/types/onboarding';
import { toUpdateProfileRequest, toUpdatePreferencesRequest } from '@/lib/onboardingToApi';
import { usersApi } from '@/services/api';
import { authService } from '@/services/authService';

export default function EditDetailsScreen() {
  const router = useRouter();
  const { data, set } = useOnboarding();
  const { logActivity } = useDemo();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const prefs = data.partnerPrefs || ({} as PartnerPrefs);
  const ageMin = prefs.ageMin || 24;
  const ageMax = prefs.ageMax || 32;

  const setPrefs = (patch: Partial<PartnerPrefs>) => {
    set({ partnerPrefs: { ...prefs, ...patch } });
  };

  const handleSave = async () => {
    setSaving(true);
    logActivity('Your details changed', "I've re-checked your shortlist against the new details.");

    // Sync to backend — fire both endpoints in parallel, never block the UI on failure
    try {
      if (await authService.isAuthenticated()) {
        await Promise.allSettled([
          usersApi.updateMyProfile(toUpdateProfileRequest(data)),
          usersApi.updatePartnerPreferences(toUpdatePreferencesRequest(data.partnerPrefs ?? {})),
        ]);
      }
    } catch {
      // Network or auth error — local data already saved, safe to continue
    }

    setSaving(false);
    setSaved(true);
    setTimeout(() => {
      router.back();
    }, 600);
  };

  return (
    <View style={styles.container}>
      <TopBar title="Edit my details" backTo="/profile" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.introText}>
          These are the facts I match on. The rest of your Vyb comes from our conversations.
        </Text>

        <View style={styles.formSection}>
          <Text style={styles.sectionHeader}>PERSONAL BASICS</Text>

          {/* First Name */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>FIRST NAME</Text>
            <TextInput
              value={data.firstName || ''}
              onChangeText={(v) => set({ firstName: v })}
              placeholder="Your first name"
              placeholderTextColor={colors.textMuted}
              style={styles.textInput}
            />
          </View>

          {/* Last Name */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>LAST NAME</Text>
            <TextInput
              value={data.lastName || ''}
              onChangeText={(v) => set({ lastName: v })}
              placeholder="Your last name"
              placeholderTextColor={colors.textMuted}
              style={styles.textInput}
            />
          </View>

          {/* City */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>CITY</Text>
            <View style={styles.chipRow}>
              {cityOptions.slice(0, 8).map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => set({ city: c })}
                  style={[
                    styles.chip,
                    data.city === c ? styles.chipSelected : styles.chipDefault,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      data.city === c ? styles.chipTextSelected : styles.chipTextDefault,
                    ]}
                  >
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Profession */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>PROFESSION</Text>
            <TextInput
              value={data.profession || ''}
              onChangeText={(v) => set({ profession: v })}
              placeholder="Your profession"
              placeholderTextColor={colors.textMuted}
              style={styles.textInput}
            />
          </View>

          {/* Mother Tongue */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>MOTHER TONGUE</Text>
            <View style={styles.chipRow}>
              {motherTongueOptions.slice(0, 8).map((mt) => (
                <TouchableOpacity
                  key={mt}
                  onPress={() => set({ motherTongue: mt })}
                  style={[
                    styles.chip,
                    data.motherTongue === mt ? styles.chipSelected : styles.chipDefault,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      data.motherTongue === mt ? styles.chipTextSelected : styles.chipTextDefault,
                    ]}
                  >
                    {mt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Religion */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>RELIGION</Text>
            <View style={styles.chipRow}>
              {religionOptions.slice(0, 7).map((r) => (
                <TouchableOpacity
                  key={r}
                  onPress={() => set({ religion: r })}
                  style={[
                    styles.chip,
                    data.religion === r ? styles.chipSelected : styles.chipDefault,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      data.religion === r ? styles.chipTextSelected : styles.chipTextDefault,
                    ]}
                  >
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Diet */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>DIET</Text>
            <View style={styles.chipRow}>
              {dietOptions.map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => set({ diet: d })}
                  style={[
                    styles.chip,
                    data.diet === d ? styles.chipSelected : styles.chipDefault,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      data.diet === d ? styles.chipTextSelected : styles.chipTextDefault,
                    ]}
                  >
                    {d}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Education */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>EDUCATION</Text>
            <View style={styles.chipRow}>
              {educationOptions.map((ed) => (
                <TouchableOpacity
                  key={ed}
                  onPress={() => set({ education: ed })}
                  style={[
                    styles.chip,
                    data.education === ed ? styles.chipSelected : styles.chipDefault,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      data.education === ed ? styles.chipTextSelected : styles.chipTextDefault,
                    ]}
                  >
                    {ed}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Income */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>ANNUAL INCOME</Text>
            <View style={styles.chipRow}>
              {incomeOptions.map((inc) => (
                <TouchableOpacity
                  key={inc}
                  onPress={() => set({ income: inc })}
                  style={[
                    styles.chip,
                    data.income === inc ? styles.chipSelected : styles.chipDefault,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      data.income === inc ? styles.chipTextSelected : styles.chipTextDefault,
                    ]}
                  >
                    {inc}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Family Structure */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>FAMILY STRUCTURE</Text>
            <View style={styles.chipRow}>
              {familyTypeOptions.map((f) => (
                <TouchableOpacity
                  key={f}
                  onPress={() => set({ familyType: f })}
                  style={[
                    styles.chip,
                    data.familyType === f ? styles.chipSelected : styles.chipDefault,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      data.familyType === f ? styles.chipTextSelected : styles.chipTextDefault,
                    ]}
                  >
                    {f}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Partner Preferences */}
        <View style={[styles.formSection, { marginTop: 32 }]}>
          <Text style={styles.sectionHeader}>WHAT I'M LOOKING FOR</Text>

          {/* Age range */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>PARTNER AGE RANGE</Text>
            <View style={styles.ageStepperRow}>
              <View style={styles.stepperCol}>
                <Text style={styles.stepperSubLabel}>Min: {ageMin}</Text>
                <View style={styles.stepperControls}>
                  <TouchableOpacity
                    onPress={() => setPrefs({ ageMin: Math.max(21, ageMin - 1) })}
                    style={styles.stepBtn}
                  >
                    <Text style={styles.stepBtnText}>-</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setPrefs({ ageMin: Math.min(ageMax, ageMin + 1) })}
                    style={styles.stepBtn}
                  >
                    <Text style={styles.stepBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.stepperCol}>
                <Text style={styles.stepperSubLabel}>Max: {ageMax}</Text>
                <View style={styles.stepperControls}>
                  <TouchableOpacity
                    onPress={() => setPrefs({ ageMax: Math.max(ageMin, ageMax - 1) })}
                    style={styles.stepBtn}
                  >
                    <Text style={styles.stepBtnText}>-</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setPrefs({ ageMax: Math.min(50, ageMax + 1) })}
                    style={styles.stepBtn}
                  >
                    <Text style={styles.stepBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          {/* Partner Location */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>LOCATION PREFERENCE</Text>
            <View style={styles.chipRow}>
              {prefRelocateOptions.map((loc) => (
                <TouchableOpacity
                  key={loc}
                  onPress={() => setPrefs({ city: loc })}
                  style={[
                    styles.chip,
                    prefs.city === loc ? styles.chipSelected : styles.chipDefault,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      prefs.city === loc ? styles.chipTextSelected : styles.chipTextDefault,
                    ]}
                  >
                    {loc}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Partner Education */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>MINIMUM EDUCATION</Text>
            <View style={styles.chipRow}>
              {prefEducationOptions.map((ed) => (
                <TouchableOpacity
                  key={ed}
                  onPress={() => setPrefs({ education: ed })}
                  style={[
                    styles.chip,
                    prefs.education === ed ? styles.chipSelected : styles.chipDefault,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      prefs.education === ed ? styles.chipTextSelected : styles.chipTextDefault,
                    ]}
                  >
                    {ed}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Partner Diet */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>DIET PREFERENCE</Text>
            <View style={styles.chipRow}>
              {prefDietOptions.map((dt) => (
                <TouchableOpacity
                  key={dt}
                  onPress={() => setPrefs({ diet: dt })}
                  style={[
                    styles.chip,
                    prefs.diet === dt ? styles.chipSelected : styles.chipDefault,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      prefs.diet === dt ? styles.chipTextSelected : styles.chipTextDefault,
                    ]}
                  >
                    {dt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Partner Religion */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>RELIGION PREFERENCE</Text>
            <View style={styles.chipRow}>
              {prefReligionOptions.map((rel) => (
                <TouchableOpacity
                  key={rel}
                  onPress={() => setPrefs({ religion: rel })}
                  style={[
                    styles.chip,
                    prefs.religion === rel ? styles.chipSelected : styles.chipDefault,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      prefs.religion === rel ? styles.chipTextSelected : styles.chipTextDefault,
                    ]}
                  >
                    {rel}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Partner Career */}
          <View style={styles.fieldBlock}>
            <Text style={styles.fieldLabel}>CAREER & AMBITION</Text>
            <View style={styles.chipRow}>
              {prefCareerOptions.map((car) => (
                <TouchableOpacity
                  key={car}
                  onPress={() => setPrefs({ career: car })}
                  style={[
                    styles.chip,
                    prefs.career === car ? styles.chipSelected : styles.chipDefault,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      prefs.career === car ? styles.chipTextSelected : styles.chipTextDefault,
                    ]}
                  >
                    {car}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Floating Save Button */}
      <View style={styles.footerBar}>
        <PillButton onPress={handleSave} disabled={saving}>
          {saving ? 'Saving…' : saved ? 'Saved!' : 'Save changes'}
        </PillButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 120,
  },
  introText: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  formSection: {
    marginTop: 20,
    gap: 16,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: colors.coral,
    marginBottom: 4,
  },
  fieldBlock: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: colors.textMuted,
  },
  textInput: {
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    fontSize: 14,
    fontWeight: '600',
    color: colors.foreground,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipDefault: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.coral,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  chipTextDefault: {
    color: colors.foreground,
  },
  chipTextSelected: {
    color: colors.white,
  },
  ageStepperRow: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 6,
  },
  stepperCol: {
    flex: 1,
    backgroundColor: colors.card,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepperSubLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.foreground,
    marginBottom: 8,
  },
  stepperControls: {
    flexDirection: 'row',
    gap: 8,
  },
  stepBtn: {
    flex: 1,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.foreground,
  },
  footerBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
  },
});
