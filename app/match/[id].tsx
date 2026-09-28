import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, MessageCircle } from 'lucide-react-native';
import { TopBar } from '@/components/shell/TopBar';
import { StarRating } from '@/components/profile/StarRating';
import { BottomSheet } from '@/components/shell/BottomSheet';
import { PillButton } from '@/components/shell/PillButton';
import { FeedbackSheet } from '@/components/feedback/FeedbackSheet';
import { useDemo } from '@/hooks/useDemo';
import { useJourney } from '@/hooks/useJourney';
import { matches } from '@/data/matchData';
import { dimensions } from '@/data/journeyData';
import { colors, gradients } from '@/theme/colors';
import { matchesApi } from '@/services/api';

export default function MatchDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = matches[id || 'm-1'];

  const { stats } = useJourney();
  const demo = useDemo();
  const status = (id && demo.state.intros[id]) || 'new';

  const [score, setScore] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [requestedModal, setRequestedModal] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const coverageFor = (dim: string) =>
    stats.perDimension.find((p) => p.id === dim)?.coverage ?? 0;
  const journeyStarted = stats.perDimension.some((p) => p.coverage > 0);

  useEffect(() => {
    if (!profile) return;
    setScore(0);
    setRevealed(false);

    const revealTimer = setTimeout(() => setRevealed(true), 350);
    let n = 0;
    const interval = setInterval(() => {
      n += 2;
      if (n >= profile.score) {
        n = profile.score;
        clearInterval(interval);
      }
      setScore(n);
    }, 20);

    return () => {
      clearInterval(interval);
      clearTimeout(revealTimer);
    };
  }, [profile?.score]);

  if (!profile) {
    return (
      <View style={styles.container}>
        <TopBar title="Introduction" backTo="/matches" />
        <View style={styles.notFoundCenter}>
          <Text style={styles.notFoundText}>Profile not found.</Text>
        </View>
      </View>
    );
  }

  const handleRequest = () => {
    if (!id) return;
    demo.setIntroStatus(id, 'requested');
    demo.logActivity(
      'Introduction requested',
      `I'm coordinating a time with ${profile.name.split(' ')[0]}.`
    );
    try {
      matchesApi.requestIntroduction(id).catch(() => {});
    } catch (e) {}
    setRequestedModal(true);

    setTimeout(() => {
      demo.setIntroStatus(id, 'scheduled');
      demo.notify({
        title: `Your meeting with ${profile.name.split(' ')[0]} is being arranged`,
        body: "I've suggested three times this week. I'll confirm as soon as she picks one.",
        to: `/match/${id}`,
      });
    }, 2600);
  };

  const handlePass = () => {
    if (!id) return;
    demo.setIntroStatus(id, 'passed');
    demo.logActivity(
      'You passed on an introduction',
      `Noted — I won't bring you profiles like ${profile.name.split(' ')[0]}'s again.`
    );
    try {
      matchesApi.passIntroduction(id).catch(() => {});
    } catch (e) {}
    router.replace('/(tabs)/matches');
  };

  const firstName = profile.name.split(' ')[0];

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Gradient Top Banner */}
        <LinearGradient
          colors={gradients.vyb}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.topBanner}
        >
          <TopBar
            title="Curated introduction"
            backTo="/matches"
            variant="transparent"
            right={
              <View style={styles.dayPill}>
                <Text style={styles.dayPillText}>
                  {demo.plan ? demo.plan.name : `Day ${demo.day} of 7`}
                </Text>
              </View>
            }
          />

          <View style={styles.profileHeader}>
            <View style={styles.avatarRing}>
              <View style={styles.avatarInner}>
                <Text style={styles.avatarInitials}>{profile.initials}</Text>
              </View>
              <View style={styles.scoreBadge}>
                <Text style={styles.scoreBadgeText}>{score}% Compatible</Text>
              </View>
            </View>

            <Text style={styles.profileName}>
              {profile.name}, {profile.age}
            </Text>
            <Text style={styles.profileSubtitle}>
              {profile.profession} · {profile.city}
            </Text>

            <View style={styles.starsWrapper}>
              <StarRating
                value={profile.stars}
                size={22}
                color={colors.sun}
                muted={!revealed}
              />
              <Text style={styles.starsLabel}>
                {profile.stars} / 5 overall match
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Content Sheet */}
        <View style={styles.sheetContent}>
          {/* Vyb's Note */}
          <View style={styles.noteCard}>
            <Text style={styles.noteLabel}>VYB'S NOTE</Text>
            <Text style={styles.noteText}>{profile.intro}</Text>
          </View>

          {/* Compatibility Breakdown Across 10 Areas */}
          <Text style={styles.breakdownTitle}>Compatibility breakdown</Text>
          <Text style={styles.breakdownSub}>
            All ten areas of your Vyb, rated out of 5 for fit. Ask me about any of them.
          </Text>

          <View style={styles.dimensionsList}>
            {dimensions.map((dim) => {
              const dimData = profile.dimensions.find((x) => x.dim === dim.id);
              const isKnown = !journeyStarted || coverageFor(dim.id) > 0;
              const dimScore = dimData?.stars || 4;

              return (
                <View key={dim.id} style={styles.dimCard}>
                  <View style={styles.dimHeader}>
                    <View style={styles.dimTitleCol}>
                      <Text style={styles.dimName}>{dim.chapter}</Text>
                      <Text style={styles.dimSubtitle}>{dim.short}</Text>
                    </View>
                    <View style={styles.dimScoreBox}>
                      <StarRating value={dimScore} size={14} color={colors.coral} />
                      <Text style={styles.dimScoreText}>{dimScore}/5</Text>
                    </View>
                  </View>

                  <Text style={styles.dimReason}>
                    {dimData?.detail ||
                      `Both of you align naturally on ${dim.short.toLowerCase()} expectations.`}
                  </Text>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => router.push(`/chat?topic=${dim.id}` as any)}
                    style={styles.askVybBtn}
                  >
                    <MessageCircle size={14} color={colors.coral} />
                    <Text style={styles.askVybText}>Ask Vyb about this</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Floating Action Bar */}
      <View style={styles.bottomBar}>
        {status === 'new' && (
          <View style={styles.actionRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handlePass}
              style={styles.passBtn}
            >
              <Text style={styles.passBtnText}>Pass</Text>
            </TouchableOpacity>
            <View style={styles.requestBtnCol}>
              <PillButton onPress={handleRequest}>Request introduction</PillButton>
            </View>
          </View>
        )}

        {status === 'requested' && (
          <View style={styles.statusInfoBox}>
            <Text style={styles.statusInfoTitle}>Introduction requested</Text>
            <Text style={styles.statusInfoSub}>
              I'm reaching out to {firstName} to coordinate a time.
            </Text>
          </View>
        )}

        {status === 'scheduled' && (
          <View style={styles.scheduledActionBox}>
            <View style={styles.scheduledBadge}>
              <Check size={14} color={colors.white} />
              <Text style={styles.scheduledBadgeText}>Meeting being arranged</Text>
            </View>
            <TouchableOpacity
              onPress={() => setFeedbackOpen(true)}
              style={styles.feedbackActionBtn}
            >
              <Text style={styles.feedbackActionText}>
                Already met? Tell Vyb how it went
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {status === 'passed' && (
          <View style={styles.statusInfoBox}>
            <Text style={styles.statusInfoTitle}>You passed on this introduction</Text>
            <Text style={styles.statusInfoSub}>
              Vyb has tuned your preferences accordingly.
            </Text>
          </View>
        )}
      </View>

      {/* Requested Confirmation Sheet */}
      <BottomSheet
        visible={requestedModal}
        onClose={() => setRequestedModal(false)}
        title="Introduction Requested"
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalBody}>
            I've sent an invitation to {firstName}. When she confirms, I'll coordinate a convenient time for both of you to connect.
          </Text>
          <View style={{ marginTop: 20 }}>
            <PillButton onPress={() => setRequestedModal(false)}>Got it</PillButton>
          </View>
        </View>
      </BottomSheet>

      {/* Feedback Sheet */}
      <FeedbackSheet
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        name={firstName}
        matchId={id}
      />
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
    paddingBottom: 130,
  },
  notFoundCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  notFoundText: {
    fontSize: 16,
    color: colors.textMuted,
  },
  topBanner: {
    paddingBottom: 48,
  },
  dayPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  dayPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.white,
  },
  profileHeader: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 8,
  },
  avatarRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarInner: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.coral,
  },
  scoreBadge: {
    position: 'absolute',
    bottom: -8,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: colors.sun,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  scoreBadgeText: {
    fontSize: 11,
    fontWeight: '900',
    color: colors.ink,
  },
  profileName: {
    marginTop: 20,
    fontSize: 26,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.5,
  },
  profileSubtitle: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.85)',
  },
  starsWrapper: {
    marginTop: 12,
    alignItems: 'center',
    gap: 4,
  },
  starsLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.white,
  },
  sheetContent: {
    marginTop: -28,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: colors.background,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  noteCard: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  noteLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: colors.violet,
  },
  noteText: {
    marginTop: 8,
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.foreground,
  },
  breakdownTitle: {
    marginTop: 26,
    fontSize: 18,
    fontWeight: '800',
    color: colors.foreground,
  },
  breakdownSub: {
    marginTop: 4,
    fontSize: 12.5,
    color: colors.textMuted,
    lineHeight: 18,
  },
  dimensionsList: {
    marginTop: 18,
    gap: 12,
  },
  dimCard: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dimHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  dimTitleCol: {
    flex: 1,
  },
  dimName: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.foreground,
  },
  dimSubtitle: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 1,
  },
  dimScoreBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dimScoreText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.coral,
  },
  dimReason: {
    marginTop: 10,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textMuted,
  },
  askVybBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  askVybText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.coral,
  },
  bottomBar: {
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
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  passBtn: {
    paddingHorizontal: 22,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textMuted,
  },
  requestBtnCol: {
    flex: 1,
  },
  statusInfoBox: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  statusInfoTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.foreground,
  },
  statusInfoSub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  scheduledActionBox: {
    alignItems: 'center',
    gap: 8,
  },
  scheduledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.coral,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  scheduledBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.white,
  },
  feedbackActionBtn: {
    paddingVertical: 6,
  },
  feedbackActionText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.coral,
  },
  modalContent: {
    paddingTop: 8,
  },
  modalBody: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.foreground,
  },
});
