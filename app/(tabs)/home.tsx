import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Bell, ChevronRight, Sparkles, Users } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TopBar } from '@/components/shell/TopBar';
import { TraitBars } from '@/components/profile/TraitBars';
import { VybMeterCard } from '@/components/profile/VybMeter';
import { useDemo } from '@/hooks/useDemo';
import { useIntroductions, introStatusLabel } from '@/hooks/useIntroductions';
import { useVybUser } from '@/hooks/useVybUser';
import { matches } from '@/data/matchData';
import { colors, gradients } from '@/theme/colors';
import { notificationsApi, ActivityLogItem } from '@/services/api';
import { authService } from '@/services/authService';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function timeAgo(at: number) {
  const mins = Math.max(1, Math.round((Date.now() - at) / 60000));
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  return `${Math.round(hours / 24)} d ago`;
}

export default function HomeScreen() {
  const router = useRouter();
  const user = useVybUser();
  const demo = useDemo();
  const { unlocked } = useIntroductions();

  const [apiActivities, setApiActivities] = useState<ActivityLogItem[]>([]);

  useEffect(() => {
    let mounted = true;
    async function sync() {
      try {
        if (!await authService.isAuthenticated()) return;
        const res = await notificationsApi.getActivityLog();
        if (mounted && res.data?.activities) {
          setApiActivities(res.data.activities);
        }
      } catch {}
    }
    sync();
    return () => { mounted = false; };
  }, []);

  const mergedActivities = [
    ...apiActivities.map((a) => ({
      id: a.id,
      title: a.title,
      detail: a.detail,
      time: new Date(a.createdAt).getTime(),
    })),
    ...demo.state.activity.map((a) => ({
      id: a.id,
      title: a.title,
      detail: a.detail,
      time: a.at,
    }))
  ];
  const uniqueActivities = Array.from(new Map(mergedActivities.map((item) => [item.id, item])).values()).sort((a, b) => b.time - a.time);

  const currentIntro = unlocked[0] ? matches[unlocked[0].id] : null;
  const trialProgress = demo.plan ? 33 : Math.round((demo.day / 7) * 100);

  return (
    <View style={styles.container}>
      <TopBar
        title="Vyb"
        right={
          <TouchableOpacity
            onPress={() => router.push('/notifications')}
            style={styles.bellBtn}
          >
            <Bell size={20} color={colors.foreground} />
            {demo.unreadCount > 0 && (
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>{demo.unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.greetingText}>
          {greeting()}, {user.firstName}
        </Text>
        <Text style={styles.headline}>I'm still looking, and I'm being picky.</Text>

        {/* Plan Card */}
        <LinearGradient
          colors={gradients.vyb}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.planCard}
        >
          <Text style={styles.planBadge}>YOUR PLAN</Text>
          <Text style={styles.planTitle}>{demo.planLabel}</Text>
          <Text style={styles.planSubtitle}>{demo.planSubLabel}</Text>

          <View style={styles.progressTrack}>
            <View style={[styles.progressBar, { width: `${trialProgress}%` }]} />
          </View>

          {!demo.plan && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push('/paywall')}
              style={styles.planActionBtn}
            >
              <Text style={styles.planActionBtnText}>
                {demo.day >= 7
                  ? 'Your trial ends today — pick a plan'
                  : 'See what happens after day 7'}
              </Text>
            </TouchableOpacity>
          )}
        </LinearGradient>

        {/* Curated Intro Card or Prompt to Chat */}
        {currentIntro ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push(`/match/${currentIntro.id}` as any)}
            style={styles.introCard}
          >
            <View style={styles.initialsCircle}>
              <Text style={styles.initialsText}>{currentIntro.initials}</Text>
            </View>
            <View style={styles.introInfo}>
              <Text style={styles.introName}>
                {currentIntro.name} · {currentIntro.score}%
              </Text>
              <Text style={styles.introStatus}>
                {introStatusLabel[unlocked[0]!.status]}
              </Text>
            </View>
            <ChevronRight size={20} color={colors.textMuted} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push('/chat')}
            style={styles.emptyIntroCard}
          >
            <Text style={styles.emptyIntroTitle}>
              No introductions yet — that's on purpose.
            </Text>
            <Text style={styles.emptyIntroBody}>
              Keep talking to me. Your first introduction arrives once your Vyb is 30% built.
            </Text>
            <Text style={styles.emptyIntroCta}>Chat with Vyb →</Text>
          </TouchableOpacity>
        )}

        {/* Who's on Vyb */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.push('/matches')}
          style={styles.whosCard}
        >
          <View style={styles.whosIconWrapper}>
            <Users size={22} color={colors.violet} />
          </View>
          <View style={styles.whosInfo}>
            <Text style={styles.whosTitle}>Who's on Vyb</Text>
            <Text style={styles.whosSubtitle}>
              See the people your introductions come from
            </Text>
          </View>
          <ChevronRight size={20} color={colors.textMuted} />
        </TouchableOpacity>

        {/* Vyb Meter */}
        <View style={styles.sectionSpacer}>
          <VybMeterCard />
        </View>

        {/* What Vyb Understands */}
        <View style={styles.traitCard}>
          <View style={styles.traitHeader}>
            <Text style={styles.traitTitle}>What Vyb understands</Text>
            <TouchableOpacity onPress={() => router.push('/profile')}>
              <Text style={styles.viewLink}>View</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.traitContent}>
            <TraitBars compact />
          </View>
        </View>

        {/* Activity Feed */}
        <Text style={styles.activityHeading}>Recent activity</Text>
        {uniqueActivities.length === 0 ? (
          <View style={styles.emptyActivity}>
            <Text style={styles.emptyActivityText}>
              Nothing yet. Everything I learn about you will show up here.
            </Text>
          </View>
        ) : (
          <View style={styles.activityList}>
            {uniqueActivities.map((item) => (
              <View key={item.id} style={styles.activityItem}>
                <View style={styles.activityIcon}>
                  <Sparkles size={16} color={colors.violet} />
                </View>
                <View style={styles.activityTextCol}>
                  <Text style={styles.activityItemTitle}>{item.title}</Text>
                  <Text style={styles.activityItemDetail}>{item.detail}</Text>
                  <Text style={styles.activityItemTime}>{timeAgo(item.time)}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: colors.coral,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.white,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110,
  },
  greetingText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  headline: {
    marginTop: 4,
    fontSize: 24,
    fontWeight: '800',
    color: colors.foreground,
    lineHeight: 30,
    letterSpacing: -0.5,
  },
  planCard: {
    marginTop: 20,
    borderRadius: 24,
    padding: 20,
    shadowColor: colors.violet,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 5,
  },
  planBadge: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: 'rgba(255, 255, 255, 0.75)',
  },
  planTitle: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: '800',
    color: colors.white,
  },
  planSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '500',
  },
  progressTrack: {
    marginTop: 16,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.sun,
  },
  planActionBtn: {
    marginTop: 16,
    borderRadius: 20,
    backgroundColor: colors.white,
    paddingVertical: 12,
    alignItems: 'center',
  },
  planActionBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.coral,
  },
  introCard: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  initialsCircle: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: 'rgba(235, 94, 85, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.coral,
  },
  introInfo: {
    flex: 1,
  },
  introName: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.foreground,
  },
  introStatus: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },
  emptyIntroCard: {
    marginTop: 16,
    padding: 18,
    borderRadius: 22,
    backgroundColor: 'rgba(235, 94, 85, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(235, 94, 85, 0.25)',
  },
  emptyIntroTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.foreground,
  },
  emptyIntroBody: {
    marginTop: 6,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textMuted,
  },
  emptyIntroCta: {
    marginTop: 10,
    fontSize: 12.5,
    fontWeight: '800',
    color: colors.coral,
  },
  whosCard: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  whosIconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: 'rgba(124, 92, 191, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  whosInfo: {
    flex: 1,
  },
  whosTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.foreground,
  },
  whosSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },
  sectionSpacer: {
    marginTop: 16,
  },
  traitCard: {
    marginTop: 16,
    padding: 18,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  traitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  traitTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.foreground,
  },
  viewLink: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.coral,
  },
  traitContent: {
    marginTop: 4,
  },
  activityHeading: {
    marginTop: 28,
    fontSize: 16,
    fontWeight: '800',
    color: colors.foreground,
  },
  emptyActivity: {
    marginTop: 10,
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  emptyActivityText: {
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textMuted,
  },
  activityList: {
    marginTop: 12,
    gap: 10,
  },
  activityItem: {
    flexDirection: 'row',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  activityIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(124, 92, 191, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityTextCol: {
    flex: 1,
  },
  activityItemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.foreground,
  },
  activityItemDetail: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 16,
  },
  activityItemTime: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
  },
});
