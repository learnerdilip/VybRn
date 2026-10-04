import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { TopBar } from '@/components/shell/TopBar';
import { BottomSheet } from '@/components/shell/BottomSheet';
import { PillButton } from '@/components/shell/PillButton';
import { useDemo } from '@/hooks/useDemo';
import { useJourney } from '@/hooks/useJourney';
import { useOnboarding } from '@/hooks/useOnboarding';
import { authService } from '@/services/authService';
import { colors } from '@/theme/colors';

export default function SettingsScreen() {
  const router = useRouter();
  const demo = useDemo();
  const journey = useJourney();
  const onboarding = useOnboarding();

  const [toggles, setToggles] = useState({
    intros: true,
    nudges: true,
    photos: true,
    pause: false,
  });
  const [confirmModal, setConfirmModal] = useState(false);

  const flip = (k: keyof typeof toggles) =>
    setToggles((prev) => ({ ...prev, [k]: !prev[k] }));

  const handleStartOver = () => {
    demo.reset();
    journey.reset();
    onboarding.reset();
    setConfirmModal(false);
    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <TopBar title="Settings" backTo="/profile" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Notifications Section */}
        <View style={styles.section}>
          <Text style={styles.sectionOverline}>NOTIFICATIONS</Text>
          <View style={styles.cardGroup}>
            <View style={styles.toggleRow}>
              <View style={styles.toggleCol}>
                <Text style={styles.toggleTitle}>New introductions</Text>
                <Text style={styles.toggleSub}>
                  I'll ping you the moment someone is worth your time.
                </Text>
              </View>
              <Switch
                value={toggles.intros}
                onValueChange={() => flip('intros')}
                trackColor={{ false: colors.secondary, true: colors.coral }}
                thumbColor={colors.white}
              />
            </View>

            <View style={[styles.toggleRow, styles.rowBorder]}>
              <View style={styles.toggleCol}>
                <Text style={styles.toggleTitle}>Nudges to keep chatting</Text>
                <Text style={styles.toggleSub}>
                  A gentle reminder when we haven't spoken in a couple of days.
                </Text>
              </View>
              <Switch
                value={toggles.nudges}
                onValueChange={() => flip('nudges')}
                trackColor={{ false: colors.secondary, true: colors.coral }}
                thumbColor={colors.white}
              />
            </View>
          </View>
        </View>

        {/* Privacy Section */}
        <View style={styles.section}>
          <Text style={styles.sectionOverline}>PRIVACY</Text>
          <View style={styles.cardGroup}>
            <View style={styles.toggleRow}>
              <View style={styles.toggleCol}>
                <Text style={styles.toggleTitle}>
                  Photos only for my introductions
                </Text>
                <Text style={styles.toggleSub}>
                  Nobody browses you. Photos are shown only to people I introduce you to.
                </Text>
              </View>
              <Switch
                value={toggles.photos}
                onValueChange={() => flip('photos')}
                trackColor={{ false: colors.secondary, true: colors.coral }}
                thumbColor={colors.white}
              />
            </View>

            <View style={[styles.toggleRow, styles.rowBorder]}>
              <View style={styles.toggleCol}>
                <Text style={styles.toggleTitle}>Pause my search</Text>
                <Text style={styles.toggleSub}>
                  I'll stop bringing you introductions until you switch this off.
                </Text>
              </View>
              <Switch
                value={toggles.pause}
                onValueChange={() => flip('pause')}
                trackColor={{ false: colors.secondary, true: colors.coral }}
                thumbColor={colors.white}
              />
            </View>
          </View>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionOverline}>ACCOUNT</Text>
          <View style={styles.cardGroup}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/edit-details')}
              style={styles.navRow}
            >
              <Text style={styles.navRowLabel}>Edit my details</Text>
              <ChevronRight size={18} color={colors.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/pricing')}
              style={[styles.navRow, styles.rowBorder]}
            >
              <Text style={styles.navRowLabel}>
                {demo.plan ? 'Change my plan' : 'See plans'}
              </Text>
              <View style={styles.navRowRight}>
                <Text style={styles.navRowValue}>{demo.planLabel}</Text>
                <ChevronRight size={18} color={colors.textMuted} />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Demo Section */}
        <View style={styles.section}>
          <Text style={styles.sectionOverline}>DEMO</Text>
          <View style={styles.cardGroup}>
            <View style={styles.demoBox}>
              <Text style={styles.demoText}>
                Starting over clears your sign-up answers, your Vyb, your introductions and your plan — handy before showing someone else.
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setConfirmModal(true)}
                style={styles.resetBtn}
              >
                <Text style={styles.resetBtnText}>Start the demo over</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Log Out */}
        <TouchableOpacity
          onPress={async () => {
            await authService.logout();
            demo.reset();
            journey.reset();
            onboarding.reset();
            router.replace('/');
          }}
          style={styles.logoutBtn}
        >
          <Text style={styles.logoutBtnText}>Log out</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Confirmation BottomSheet */}
      <BottomSheet
        visible={confirmModal}
        onClose={() => setConfirmModal(false)}
        title="Start over?"
      >
        <View style={styles.confirmContent}>
          <Text style={styles.confirmBody}>
            This wipes everything and takes you back to the welcome screen.
          </Text>
          <View style={styles.confirmActions}>
            <PillButton onPress={handleStartOver}>Yes, wipe it all</PillButton>
            <PillButton variant="ghost" onPress={() => setConfirmModal(false)}>
              Keep my demo
            </PillButton>
          </View>
        </View>
      </BottomSheet>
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
    paddingBottom: 110,
  },
  section: {
    marginBottom: 24,
  },
  sectionOverline: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: colors.textMuted,
    marginBottom: 10,
  },
  cardGroup: {
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    gap: 12,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  toggleCol: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.foreground,
  },
  toggleSub: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  navRowLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.foreground,
  },
  navRowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navRowValue: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textMuted,
  },
  demoBox: {
    padding: 16,
  },
  demoText: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  resetBtn: {
    marginTop: 14,
    paddingVertical: 14,
    borderRadius: 20,
    backgroundColor: colors.secondary,
    alignItems: 'center',
  },
  resetBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.coral,
  },
  logoutBtn: {
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  logoutBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textMuted,
  },
  confirmContent: {
    paddingTop: 8,
  },
  confirmBody: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  confirmActions: {
    marginTop: 20,
    gap: 10,
  },
});
