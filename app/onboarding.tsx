import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Phone,
  Mail,
  Sparkles,
  Camera,
  Check,
  ShieldCheck,
  ScanFace,
  Plus,
  Trash2,
} from 'lucide-react-native';
import {
  OnboardingHeader,
  VybPrompt,
  Chips,
  TextField,
  SearchSelect,
  OtpBoxes,
  PhotoTile,
} from '@/components/onboarding';
import { PillButton } from '@/components/shell/PillButton';
import { BottomSheet } from '@/components/shell/BottomSheet';
import { useOnboarding } from '@/hooks/useOnboarding';
import { cmToFtIn } from '@/services/onboardingService';
import {
  genderOptions,
  cityOptions,
  religionOptions,
  casteImportanceOptions,
  communityOptions,
  horoscopeImportanceOptions,
  rashiOptions,
  nakshatraOptions,
  manglikOptions,
  motherTongueOptions,
  educationOptions,
  incomeOptions,
  familyTypeOptions,
  dietOptions,
  samplePhotos,
  providerCopy,
  prefRelocateOptions,
  prefEducationOptions,
  prefCareerOptions,
  prefReligionOptions,
  prefCommunityOptions,
  prefDietOptions,
  prefMaritalOptions,
  prefChildrenOptions,
  prefIncomeOptions,
  partnerPriorityOptions,
} from '@/data/onboardingData';
import { colors, gradients } from '@/theme/colors';
import { OnboardingData, AuthMethod, PartnerPrefs } from '@/types/onboarding';

const STEPS = [
  'login',
  'phone',
  'email',
  'otp',
  'oauth',
  'name',
  'gender',
  'priorities',
  'dob',
  'height',
  'city',
  'religion',
  'caste',
  'community',
  'horoscope',
  'birthDetails',
  'motherTongue',
  'education',
  'profession',
  'income',
  'familyType',
  'diet',
  'prefsIntro',
  'prefAge',
  'prefCity',
  'prefEducation',
  'prefCareer',
  'prefReligion',
  'prefCommunity',
  'prefDiet',
  'prefMarital',
  'prefChildren',
  'prefIncome',
  'connect',
  'basicsDone',
  'photos',
  'verifyIntro',
  'verifyScan',
  'verifyDone',
  'feedIntro',
] as const;

type Step = (typeof STEPS)[number];

function isSkipped(data: OnboardingData, s: Step): boolean {
  const m = data.authMethod;
  if (s === 'phone') return m !== 'phone';
  if (s === 'email') return m !== 'email';
  if (s === 'otp') return m !== 'phone' && m !== 'email';
  if (s === 'oauth') return m !== 'google' && m !== 'instagram';
  if (s === 'community') return data.casteImportance === 'No, not important to me';
  if (s === 'birthDetails') return data.horoscopeImportance === 'No, not important';
  return false;
}

function stageLabel(step: Step) {
  if (['phone', 'email', 'otp', 'oauth'].includes(step)) return 'Sign up';
  if (step.startsWith('pref')) return 'Your must-haves';
  if (['photos'].includes(step)) return 'Photos';
  if (['verifyIntro', 'verifyScan', 'verifyDone'].includes(step)) return 'Verification';
  if (['feedIntro'].includes(step)) return 'Your Vyb';
  return 'Your basics';
}

export default function OnboardingScreen() {
  const router = useRouter();
  const { data, set } = useOnboarding();
  const [step, setStep] = useState<Step>('login');

  const visibleSteps = STEPS.filter((s) => !isSkipped(data, s));
  const currentIndex = Math.max(0, visibleSteps.indexOf(step));
  const progressPercent = Math.round(((currentIndex + 1) / visibleSteps.length) * 100);

  const go = (delta: number, patch?: Partial<OnboardingData>) => {
    const updated = { ...data, ...patch };
    const vis = STEPS.filter((s) => !isSkipped(updated, s));
    const at = Math.max(0, vis.indexOf(step));
    const target = vis[at + delta];
    if (target) {
      setStep(target);
    }
  };

  const next = (patch?: Partial<OnboardingData>) => {
    if (patch) set(patch);
    go(1, patch);
  };

  const back = () => go(-1);

  const jump = (target: Step) => {
    setStep(target);
  };

  // Dark screens: oauth or verifyScan
  const isDark = step === 'oauth' || step === 'verifyScan';

  if (step === 'login') {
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

  return (
    <View style={[styles.container, { backgroundColor: isDark ? colors.ink : colors.background }]}>
      <SafeAreaView style={styles.flexOne} edges={['top', 'bottom']}>
        <OnboardingHeader
          percent={progressPercent}
          onBack={currentIndex > 0 ? back : undefined}
          dark={isDark}
          step={stageLabel(step)}
        />
        <View style={styles.stepContent}>
          {renderStepContent({ step, next, jump, router })}
        </View>
      </SafeAreaView>
    </View>
  );
}

interface StepProps {
  step: Step;
  next: (patch?: Partial<OnboardingData>) => void;
  jump: (step: Step) => void;
  router: ReturnType<typeof useRouter>;
}

function renderStepContent({ step, next, jump, router }: StepProps) {
  const { data, set } = useOnboarding();
  const prefs = data.partnerPrefs || {};

  switch (step) {
    case 'phone': {
      const [num, setNum] = useState(data.phone || '');
      return (
        <View style={styles.stepInner}>
          <VybPrompt
            question="What's your number?"
            helper="We'll send a 6-digit verification code. No spam, ever."
          />
          <View style={styles.phoneRow}>
            <View style={styles.countryCode}>
              <Text style={styles.countryCodeText}>+91</Text>
            </View>
            <View style={styles.phoneInput}>
              <TextField
                value={num}
                onChange={setNum}
                placeholder="98765 43210"
                keyboardType="phone-pad"
                autoFocus
              />
            </View>
          </View>
          <View style={styles.bottomCta}>
            <PillButton
              disabled={(num || '').replace(/\D/g, '').length < 10}
              onPress={() => next({ phone: num })}
            >
              Continue
            </PillButton>
          </View>
        </View>
      );
    }

    case 'email': {
      const [emailVal, setEmailVal] = useState(data.email || '');
      const isValid = (emailVal || '').includes('@') && (emailVal || '').includes('.');
      return (
        <View style={styles.stepInner}>
          <VybPrompt
            question="What's your email?"
            helper="We'll send a 6-digit sign-in code."
          />
          <TextField
            value={emailVal}
            onChange={setEmailVal}
            placeholder="you@domain.com"
            keyboardType="email-address"
            autoFocus
          />
          <View style={styles.bottomCta}>
            <PillButton disabled={!isValid} onPress={() => next({ email: emailVal })}>
              Continue
            </PillButton>
          </View>
        </View>
      );
    }

    case 'otp': {
      const dest = data.authMethod === 'phone' ? `+91 ${data.phone}` : data.email;
      return (
        <View style={styles.stepInner}>
          <VybPrompt
            question="Enter the 6-digit code"
            helper={`Sent to ${dest}. In this demo, entering any 6 digits will work.`}
          />
          <OtpBoxes onComplete={(code) => next({ otpCode: code })} />
        </View>
      );
    }

    case 'oauth': {
      const provider = data.authMethod === 'instagram' ? 'instagram' : 'google';
      const info = providerCopy[provider];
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
          <View style={[styles.bottomCta, { width: '100%' }]}>
            <PillButton onPress={() => next({ oauthConnected: true })}>
              Authorize Vyb
            </PillButton>
          </View>
        </View>
      );
    }

    case 'name': {
      const [firstName, setFirstName] = useState(data.firstName || '');
      return (
        <View style={styles.stepInner}>
          <VybPrompt
            line="Let's make this feel like a conversation."
            question="What should Vyb call you?"
            helper="Your first name will appear on your profile."
          />
          <TextField
            value={firstName}
            onChange={setFirstName}
            placeholder="Your first name"
            autoFocus
          />
          <View style={styles.bottomCta}>
            <PillButton
              disabled={(firstName || '').trim().length < 2}
              onPress={() => next({ firstName: (firstName || '').trim() })}
            >
              Next
            </PillButton>
          </View>
        </View>
      );
    }

    case 'gender': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt
            line="Now the quick stuff, one thing at a time."
            question="How do you describe yourself?"
          />
          <Chips
            options={genderOptions}
            value={data.gender}
            onPick={(val) => next({ gender: val })}
            columns
          />
        </View>
      );
    }

    case 'priorities': {
      const [selected, setSelected] = useState<string[]>(data.priorities || []);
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

    case 'dob': {
      const [d, setD] = useState(data.dob?.d || '');
      const [m, setM] = useState(data.dob?.m || '');
      const [y, setY] = useState(data.dob?.y || '');

      const isComplete = d.length > 0 && m.length > 0 && y.length === 4;
      const age = isComplete ? new Date().getFullYear() - Number(y) : 0;
      const isUnderage = isComplete && age < 21;

      return (
        <View style={styles.stepInner}>
          <VybPrompt question="When's your birthday?" helper="You must be at least 21 years old." />
          <View style={styles.dobRow}>
            <View style={styles.dobBox}>
              <TextField
                label="Day"
                value={d}
                onChange={(v) => setD(v.replace(/\D/g, '').slice(0, 2))}
                placeholder="14"
                keyboardType="numeric"
                autoFocus
              />
            </View>
            <View style={styles.dobBox}>
              <TextField
                label="Month"
                value={m}
                onChange={(v) => setM(v.replace(/\D/g, '').slice(0, 2))}
                placeholder="07"
                keyboardType="numeric"
              />
            </View>
            <View style={[styles.dobBox, { flex: 1.4 }]}>
              <TextField
                label="Year"
                value={y}
                onChange={(v) => setY(v.replace(/\D/g, '').slice(0, 4))}
                placeholder="1995"
                keyboardType="numeric"
              />
            </View>
          </View>

          {isUnderage && (
            <Text style={styles.errorText}>Vyb is for members 21 and above.</Text>
          )}

          <View style={styles.bottomCta}>
            <PillButton
              disabled={!isComplete || isUnderage}
              onPress={() => next({ dob: { d, m, y } })}
            >
              Next
            </PillButton>
          </View>
        </View>
      );
    }

    case 'height': {
      const [cm, setCm] = useState(data.heightCm || 172);
      return (
        <View style={styles.stepInner}>
          <VybPrompt question="How tall are you?" />
          <View style={styles.heightDisplay}>
            <Text style={styles.heightPrimary}>{cmToFtIn(cm)}</Text>
            <Text style={styles.heightSecondary}>{cm} cm</Text>
          </View>

          <View style={styles.heightControls}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setCm((v) => Math.max(140, v - 1))}
              style={styles.heightStepBtn}
            >
              <Text style={styles.heightStepBtnText}>-</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setCm((v) => Math.min(215, v + 1))}
              style={styles.heightStepBtn}
            >
              <Text style={styles.heightStepBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.heightQuickChips}>
            {[158, 165, 172, 178, 183, 188].map((val) => (
              <TouchableOpacity
                key={val}
                activeOpacity={0.8}
                onPress={() => setCm(val)}
                style={[
                  styles.heightChip,
                  cm === val && styles.heightChipSelected,
                ]}
              >
                <Text
                  style={[
                    styles.heightChipText,
                    cm === val && styles.heightChipTextSelected,
                  ]}
                >
                  {cmToFtIn(val)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.bottomCta}>
            <PillButton onPress={() => next({ heightCm: cm })}>Next</PillButton>
          </View>
        </View>
      );
    }

    case 'city': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt question="Where do you live right now?" />
          <SearchSelect
            options={cityOptions}
            value={data.city}
            onPick={(c) => next({ city: c })}
            placeholder="Search your city"
          />
        </View>
      );
    }

    case 'religion': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt question="What's your religion?" />
          <Chips
            options={religionOptions}
            value={data.religion}
            onPick={(val) => next({ religion: val })}
          />
        </View>
      );
    }

    case 'caste': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt
            question="Does caste or community matter to you in a match?"
            helper="Totally your call — Vyb works with or without this."
          />
          <Chips
            options={casteImportanceOptions}
            value={data.casteImportance}
            onPick={(val) => next({ casteImportance: val })}
            columns
          />
        </View>
      );
    }

    case 'community': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt question="Which community or sub-community?" />
          <SearchSelect
            options={communityOptions}
            value={data.community}
            onPick={(c) => next({ community: c })}
            placeholder="Search community"
          />
        </View>
      );
    }

    case 'horoscope': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt
            question="Is horoscope matching important to you?"
            helper="Totally your call — Vyb works with or without Kundli / Porutham."
          />
          <Chips
            options={horoscopeImportanceOptions}
            value={data.horoscopeImportance}
            onPick={(val) => next({ horoscopeImportance: val })}
            columns
          />
        </View>
      );
    }

    case 'birthDetails': {
      const [bPlace, setBPlace] = useState(data.birthPlace || '');
      const [rashi, setRashi] = useState(data.rashi || '');
      const [nakshatra, setNakshatra] = useState(data.nakshatra || '');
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

    case 'motherTongue': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt question="What's your mother tongue?" />
          <Chips
            options={motherTongueOptions}
            value={data.motherTongue}
            onPick={(val) => next({ motherTongue: val })}
          />
        </View>
      );
    }

    case 'education': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt question="How far did you study?" />
          <Chips
            options={educationOptions}
            value={data.education}
            onPick={(val) => next({ education: val })}
            columns
          />
        </View>
      );
    }

    case 'profession': {
      const [prof, setProf] = useState(data.profession || '');
      return (
        <View style={styles.stepInner}>
          <VybPrompt
            question="What do you do for work?"
            helper="e.g. Product Manager at FinTech, Architect, Doctor."
          />
          <TextField
            value={prof}
            onChange={setProf}
            placeholder="Your profession"
            autoFocus
          />
          <View style={styles.bottomCta}>
            <PillButton
              disabled={prof.trim().length === 0}
              onPress={() => next({ profession: prof.trim() })}
            >
              Next
            </PillButton>
          </View>
        </View>
      );
    }

    case 'income': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt
            question="Which bracket does your annual income fall in?"
            helper="Never displayed on your profile — helps me set expectations honestly."
          />
          <Chips
            options={incomeOptions}
            value={data.income}
            onPick={(val) => next({ income: val })}
            columns
          />
        </View>
      );
    }

    case 'familyType': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt question="Nuclear family or joint?" />
          <Chips
            options={familyTypeOptions}
            value={data.familyType}
            onPick={(val) => next({ familyType: val })}
            columns
          />
        </View>
      );
    }

    case 'diet': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt question="How do you eat?" />
          <Chips
            options={dietOptions}
            value={data.diet}
            onPick={(val) => next({ diet: val })}
            columns
          />
        </View>
      );
    }

    case 'prefsIntro': {
      return (
        <View style={[styles.stepInner, styles.centerContent]}>
          <View style={styles.interstitialIcon}>
            <Sparkles size={36} color={colors.coral} />
          </View>
          <Text style={styles.interstitialTitle}>Now, about who you're looking for.</Text>
          <Text style={styles.interstitialSubtitle}>
            These are your guardrails — dealbreakers and must-haves. I'll make sure every match meets these.
          </Text>
          <View style={[styles.bottomCta, { width: '100%' }]}>
            <PillButton onPress={() => next()}>Set must-haves</PillButton>
          </View>
        </View>
      );
    }

    case 'prefAge': {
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

    case 'prefCity': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt question="Where should they be located?" />
          <Chips
            options={prefRelocateOptions}
            value={prefs.city}
            onPick={(val) =>
              next({
                partnerPrefs: { ...prefs, city: val },
              })
            }
            columns
          />
        </View>
      );
    }

    case 'prefEducation': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt question="What's the minimum education you'd want?" />
          <Chips
            options={prefEducationOptions}
            value={prefs.education}
            onPick={(val) =>
              next({
                partnerPrefs: { ...prefs, education: val },
              })
            }
            columns
          />
        </View>
      );
    }

    case 'prefCareer': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt question="Does their career and ambition matter to you?" />
          <Chips
            options={prefCareerOptions}
            value={prefs.career}
            onPick={(val) =>
              next({
                partnerPrefs: { ...prefs, career: val },
              })
            }
            columns
          />
        </View>
      );
    }

    case 'prefReligion': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt question="Which religion would you want them to be?" />
          <Chips
            options={prefReligionOptions}
            value={prefs.religion}
            onPick={(val) =>
              next({
                partnerPrefs: { ...prefs, religion: val },
              })
            }
          />
        </View>
      );
    }

    case 'prefCommunity': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt
            question="Any community preference?"
            helper="Plenty of people say 'No preference' here — that's fine by me."
          />
          <Chips
            options={prefCommunityOptions}
            value={prefs.community}
            onPick={(val) =>
              next({
                partnerPrefs: { ...prefs, community: val },
              })
            }
          />
        </View>
      );
    }

    case 'prefDiet': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt question="How would you want them to eat?" />
          <Chips
            options={prefDietOptions}
            value={prefs.diet}
            onPick={(val) =>
              next({
                partnerPrefs: { ...prefs, diet: val },
              })
            }
            columns
          />
        </View>
      );
    }

    case 'prefMarital': {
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

    case 'prefChildren': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt question="Where do you stand on children?" />
          <Chips
            options={prefChildrenOptions}
            value={prefs.children}
            onPick={(val) =>
              next({
                partnerPrefs: { ...prefs, children: val },
              })
            }
            columns
          />
        </View>
      );
    }

    case 'prefIncome': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt
            question="What would you want them to be earning?"
            helper="Never shared with matches — simply keeps introductions realistic."
          />
          <Chips
            options={prefIncomeOptions}
            value={prefs.income}
            onPick={(val) =>
              next({
                partnerPrefs: { ...prefs, income: val },
              })
            }
            columns
          />
        </View>
      );
    }

    case 'connect': {
      return (
        <View style={styles.stepInner}>
          <VybPrompt
            line="Preferences locked."
            question="You've told me what matters."
            helper="I'll strictly filter out anyone who doesn't meet these."
          />
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Your Must-Haves</Text>
            <Text style={styles.summaryItem}>• Age: {prefs.ageMin}–{prefs.ageMax}</Text>
            <Text style={styles.summaryItem}>• Location: {prefs.city}</Text>
            <Text style={styles.summaryItem}>• Education: {prefs.education}</Text>
            <Text style={styles.summaryItem}>• Diet: {prefs.diet}</Text>
            <Text style={styles.summaryItem}>• Religion: {prefs.religion}</Text>
          </View>
          <View style={styles.bottomCta}>
            <PillButton onPress={() => next()}>Looks good</PillButton>
          </View>
        </View>
      );
    }

    case 'basicsDone': {
      return (
        <View style={[styles.stepInner, styles.centerContent]}>
          <View style={styles.interstitialIcon}>
            <Check size={40} color={colors.violet} />
          </View>
          <Text style={styles.interstitialTitle}>Basics done!</Text>
          <Text style={styles.interstitialSubtitle}>
            Now let's add a couple of photos and verify it's really you.
          </Text>
          <View style={[styles.bottomCta, { width: '100%' }]}>
            <PillButton onPress={() => next()}>Add photos</PillButton>
          </View>
        </View>
      );
    }

    case 'photos': {
      const [photos, setPhotos] = useState<string[]>(data.photos || ['p1', 'p2']);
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

    case 'verifyIntro': {
      return (
        <View style={[styles.stepInner, styles.centerContent]}>
          <View style={styles.verifyIntroCircle}>
            <ScanFace size={44} color={colors.violet} />
          </View>
          <Text style={styles.interstitialTitle}>Let's verify it's really you.</Text>
          <Text style={styles.interstitialSubtitle}>
            This keeps Vyb safe and authentic for everyone looking for marriage. Every member you see has passed this check.
          </Text>
          <View style={[styles.bottomCta, { width: '100%' }]}>
            <PillButton onPress={() => jump('verifyScan')}>
              Start verification
            </PillButton>
          </View>
        </View>
      );
    }

    case 'verifyScan': {
      const [phase, setPhase] = useState(0);
      const phases = ['Hold still...', 'Scanning face...', 'Matching with your photos...'];

      useEffect(() => {
        const t1 = setTimeout(() => setPhase(1), 900);
        const t2 = setTimeout(() => setPhase(2), 1900);
        const t3 = setTimeout(() => {
          set({ verified: true });
          jump('verifyDone');
        }, 3000);

        return () => {
          clearTimeout(t1);
          clearTimeout(t2);
          clearTimeout(t3);
        };
      }, []);

      return (
        <View style={[styles.stepInner, styles.centerContent]}>
          <View style={styles.scanReticle}>
            <View style={styles.scanReticleInner} />
            <ActivityIndicator size="large" color={colors.sun} style={styles.scanIndicator} />
          </View>
          <Text style={styles.scanTitle}>{phases[phase]}</Text>
          <Text style={styles.scanSubtitle}>Center your face in the circle</Text>
        </View>
      );
    }

    case 'verifyDone': {
      return (
        <View style={[styles.stepInner, styles.centerContent]}>
          <View style={styles.verifyDoneCircle}>
            <Check size={40} color={colors.white} strokeWidth={3} />
          </View>
          <Text style={styles.interstitialTitle}>You're verified</Text>
          <Text style={styles.interstitialSubtitle}>
            Great — you're officially an authenticated Vyb member.
          </Text>
          <View style={styles.verifiedBadge}>
            <ShieldCheck size={16} color={colors.violet} />
            <Text style={styles.verifiedBadgeText}>Verified member</Text>
          </View>
          <Text style={styles.verifiedFootnote}>
            This badge now sits on your profile, and on everyone I introduce you to.
          </Text>
          <View style={[styles.bottomCta, { width: '100%' }]}>
            <PillButton onPress={() => jump('feedIntro')}>
              Continue
            </PillButton>
          </View>
        </View>
      );
    }

    case 'feedIntro': {
      return (
        <View style={[styles.stepInner, styles.centerContent]}>
          <View style={styles.feedIntroLogo}>
            <Text style={styles.feedIntroLogoText}>V</Text>
          </View>
          <Text style={styles.interstitialTitle}>You're in. Let's start your journey.</Text>
          <Text style={styles.interstitialSubtitle}>
            Real people, seriously looking. Your 7-day free trial gives you two curated introductions with full compatibility breakdowns.
          </Text>
          <View style={[styles.bottomCta, { width: '100%' }]}>
            <PillButton onPress={() => router.push('/trial')}>
              Start my 7-day trial
            </PillButton>
          </View>
        </View>
      );
    }

    default:
      return null;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
  loginContent: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },
  loginLogo: {
    marginTop: 20,
    fontSize: 32,
    fontWeight: '900',
    color: colors.white,
    textAlign: 'center',
    letterSpacing: -1,
  },
  loginHero: {
    marginTop: 'auto',
    marginBottom: 28,
  },
  loginHeroTitle: {
    fontSize: 40,
    fontWeight: '900',
    color: colors.white,
    lineHeight: 46,
    letterSpacing: -1,
  },
  loginHeroSubtitle: {
    marginTop: 12,
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 24,
  },
  loginButtons: {
    gap: 12,
  },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 54,
    borderRadius: 27,
  },
  loginBtnWhite: {
    backgroundColor: colors.white,
  },
  loginBtnWhiteText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  loginBtnGlass: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  loginBtnGlassText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
  loginTerms: {
    marginTop: 16,
    textAlign: 'center',
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  stepContent: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  stepInner: {
    flex: 1,
    justifyContent: 'space-between',
  },
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
  },
  countryCode: {
    height: 56,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countryCodeText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.foreground,
  },
  phoneInput: {
    flex: 1,
  },
  dobRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  dobBox: {
    flex: 1,
  },
  errorText: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: '600',
    color: colors.coral,
  },
  heightDisplay: {
    alignItems: 'center',
    marginVertical: 20,
  },
  heightPrimary: {
    fontSize: 48,
    fontWeight: '900',
    color: colors.coral,
  },
  heightSecondary: {
    fontSize: 16,
    color: colors.textMuted,
    fontWeight: '600',
  },
  heightControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 20,
  },
  heightStepBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heightStepBtnText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.foreground,
  },
  heightQuickChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  heightChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heightChipSelected: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  heightChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.foreground,
  },
  heightChipTextSelected: {
    color: colors.white,
    fontWeight: '700',
  },
  chipsScroll: {
    paddingBottom: 20,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  choiceChip: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
  },
  choiceChipDefault: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  choiceChipSelected: {
    backgroundColor: colors.coral,
  },
  choiceChipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  choiceChipTextDefault: {
    color: colors.foreground,
  },
  choiceChipTextSelected: {
    color: colors.white,
    fontWeight: '700',
  },
  columnChips: {
    gap: 10,
    marginTop: 16,
  },
  formScroll: {
    paddingBottom: 24,
  },
  fieldGap: {
    height: 16,
  },
  subLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 8,
  },
  rangeDisplay: {
    alignItems: 'center',
    marginVertical: 20,
  },
  rangeText: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.coral,
  },
  rangePickers: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  rangeCol: {
    alignItems: 'center',
  },
  rangeLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: 8,
  },
  rangeStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepperBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnText: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.foreground,
  },
  stepperVal: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.foreground,
  },
  summaryCard: {
    padding: 20,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginVertical: 20,
    gap: 8,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.foreground,
    marginBottom: 6,
  },
  summaryItem: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 22,
  },
  interstitialIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  interstitialTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.foreground,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  interstitialSubtitle: {
    marginTop: 10,
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 300,
  },
  oauthIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  oauthTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.white,
    textAlign: 'center',
  },
  oauthSubtitle: {
    marginTop: 8,
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    maxWidth: 280,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 16,
  },
  photoGridSlot: {
    width: '30%',
    aspectRatio: 3 / 4,
    position: 'relative',
  },
  photoTile: {
    width: '100%',
    height: '100%',
  },
  photoRemoveBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoAddSlot: {
    width: '30%',
    aspectRatio: 3 / 4,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.coral,
    backgroundColor: 'rgba(235, 94, 85, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  photoAddText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.coral,
  },
  pickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingTop: 10,
  },
  pickerTile: {
    width: '31%',
    aspectRatio: 3 / 4,
  },
  verifyIntroCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(124, 92, 191, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  scanReticle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 3,
    borderColor: colors.sun,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  scanReticleInner: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  scanIndicator: {
    position: 'absolute',
  },
  scanTitle: {
    marginTop: 24,
    fontSize: 18,
    fontWeight: '800',
    color: colors.white,
  },
  scanSubtitle: {
    marginTop: 6,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  verifyDoneCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.violet,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(124, 92, 191, 0.1)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 20,
  },
  verifiedBadgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.violet,
  },
  verifiedFootnote: {
    marginTop: 10,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    maxWidth: 280,
  },
  feedIntroLogo: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  feedIntroLogoText: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.white,
  },
  bottomCta: {
    marginTop: 'auto',
    paddingTop: 16,
  },
});
