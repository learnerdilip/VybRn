import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Settings, ShieldCheck } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TopBar } from '@/components/shell/TopBar';
import { TraitBars } from '@/components/profile/TraitBars';
import { VybMeterPanel } from '@/components/profile/VybMeter';
import { useDemo } from '@/hooks/useDemo';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useVybUser } from '@/hooks/useVybUser';
import { guaranteeLine } from '@/data/matchData';
import { colors, gradients } from '@/theme/colors';
import { usersApi } from '@/services/api';
import { authService } from '@/services/authService';

export default function ProfileScreen() {
  const router = useRouter();
  const { data, set } = useOnboarding();
  const user = useVybUser();
  const demo = useDemo();
  const [busy, setBusy] = useState<string | null>(null);

  const toggleAccount = (id: string) => {
    const connected = data.connected || [];
    const next = connected.includes(id)
      ? connected.filter((x) => x !== id)
      : [...connected, id];

    setBusy(id);
    setTimeout(() => {
      set({ connected: next });
      setBusy(null);
    }, 350);
  };

  useEffect(() => {
    let mounted = true;
    async function sync() {
      try {
        if (!await authService.isAuthenticated()) return;
        const res = await usersApi.getMyProfile();
        if (mounted && res.data) {
          set({
            firstName: res.data.firstName ?? undefined,
            lastName: res.data.lastName ?? undefined,
            city: res.data.city ?? undefined,
            profession: res.data.profession ?? undefined,
            verified: res.data.verified,
          });
        }
      } catch {}
    }
    sync();
    return () => { mounted = false; };
  }, []);

  return (
    <View style={styles.container}>
      <TopBar
        title="Profile"
        right={
          <TouchableOpacity
            onPress={() => router.push('/settings')}
            style={styles.settingsBtn}
          >
            <Settings size={20} color={colors.foreground} />
          </TouchableOpacity>
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User Identity Header */}
        <View style={styles.userHeader}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{user.initials}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userSubtitle}>{user.subtitle}</Text>
            {user.verified && (
              <View style={styles.verifiedPill}>
                <ShieldCheck size={12} color={colors.violet} />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            )}
          </View>
        </View>

        {/* Your Vyb */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Vyb</Text>
          <View style={styles.sectionBody}>
            <VybMeterPanel />
          </View>
        </View>

        {/* What Vyb Understands */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What Vyb understands about you</Text>
          <View style={[styles.sectionBody, styles.cardBox]}>
            <TraitBars />
          </View>
        </View>

        {/* Your Details */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Your details</Text>
            <TouchableOpacity onPress={() => router.push('/edit-details')}>
              <Text style={styles.editLink}>Edit</Text>
            </TouchableOpacity>
          </View>
          <View style={[styles.sectionBody, styles.cardBox, styles.cardList]}>
            {user.details.map((item, index) => (
              <View
                key={item.label}
                style={[
                  styles.dataRow,
                  index > 0 && styles.rowDivider,
                ]}
              >
                <Text style={styles.dataLabel}>{item.label}</Text>
                <Text style={styles.dataValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* What I'm Looking For */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>What I'm looking for</Text>
            <TouchableOpacity onPress={() => router.push('/edit-details')}>
              <Text style={styles.editLink}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.subtext}>
            Vyb treats these as hard lines and won't introduce you outside them.
          </Text>
          <View style={[styles.sectionBody, styles.cardBox, styles.cardList]}>
            {user.lookingFor.map((item, index) => (
              <View
                key={item.label}
                style={[
                  styles.dataRow,
                  index > 0 && styles.rowDivider,
                ]}
              >
                <Text style={styles.dataLabel}>{item.label}</Text>
                <Text style={styles.dataValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Connected Accounts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Connected accounts</Text>
          <View style={[styles.sectionBody, styles.accountsList]}>
            {user.accounts.map((acc) => (
              <View key={acc.id} style={styles.accountCard}>
                <View style={styles.accountInfo}>
                  <Text style={styles.accountLabel}>{acc.label}</Text>
                  <Text style={styles.accountHandle}>{acc.handle}</Text>
                </View>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => toggleAccount(acc.id)}
                  style={[
                    styles.connectBtn,
                    acc.connected ? styles.btnConnected : styles.btnDisconnected,
                  ]}
                >
                  <Text
                    style={[
                      styles.connectBtnText,
                      acc.connected ? styles.textConnected : styles.textDisconnected,
                    ]}
                  >
                    {busy === acc.id
                      ? '...'
                      : acc.connected
                      ? 'Disconnect'
                      : 'Connect'}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {/* Plan Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Plan</Text>
          <LinearGradient
            colors={gradients.vyb}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.planCard}
          >
            <Text style={styles.planTitle}>{demo.planLabel}</Text>
            <Text style={styles.planSub}>{demo.planSubLabel}</Text>
            {demo.plan?.guaranteed && (
              <Text style={styles.guaranteeNote}>{guaranteeLine}</Text>
            )}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push(demo.plan ? '/pricing' : '/paywall')}
              style={styles.planBtn}
            >
              <Text style={styles.planBtnText}>
                {demo.plan ? 'See all plans' : 'Choose a plan'}
              </Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>

        {/* Settings Footer Link */}
        <TouchableOpacity
          onPress={() => router.push('/settings')}
          style={styles.footerLink}
        >
          <Text style={styles.footerLinkText}>Settings & account</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  settingsBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.coral,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.coral,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.white,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.foreground,
  },
  userSubtitle: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 2,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(124, 92, 191, 0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 6,
  },
  verifiedText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: colors.violet,
  },
  section: {
    marginTop: 26,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.foreground,
  },
  editLink: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.coral,
  },
  subtext: {
    marginTop: 4,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 16,
  },
  sectionBody: {
    marginTop: 12,
  },
  cardBox: {
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
  },
  cardList: {
    padding: 0,
    overflow: 'hidden',
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dataLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textMuted,
    flexShrink: 0,
  },
  dataValue: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.foreground,
    textAlign: 'right',
    flex: 1,
  },
  accountsList: {
    gap: 10,
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  accountInfo: {
    flex: 1,
  },
  accountLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.foreground,
  },
  accountHandle: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  connectBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
  },
  btnConnected: {
    backgroundColor: 'rgba(124, 92, 191, 0.1)',
  },
  btnDisconnected: {
    backgroundColor: colors.coral,
  },
  connectBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  textConnected: {
    color: colors.violet,
  },
  textDisconnected: {
    color: colors.white,
  },
  planCard: {
    marginTop: 12,
    borderRadius: 22,
    padding: 20,
    shadowColor: colors.violet,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 4,
  },
  planTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.white,
  },
  planSub: {
    marginTop: 3,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  guaranteeNote: {
    marginTop: 10,
    fontSize: 12,
    lineHeight: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  planBtn: {
    marginTop: 16,
    borderRadius: 20,
    backgroundColor: colors.white,
    paddingVertical: 12,
    alignItems: 'center',
  },
  planBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.coral,
  },
  footerLink: {
    marginTop: 28,
    alignItems: 'center',
    paddingVertical: 10,
  },
  footerLinkText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
  },
});
