import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { TopBar } from '@/components/shell/TopBar';
import { StarRating } from '@/components/profile/StarRating';
import { WhoIsOnVyb } from '@/components/matches/WhoIsOnVyb';
import { FeedbackSheet } from '@/components/feedback/FeedbackSheet';
import { useIntroductions, introStatusLabel } from '@/hooks/useIntroductions';
import { useJourney } from '@/hooks/useJourney';
import { matches } from '@/data/matchData';
import { colors } from '@/theme/colors';

export default function MatchesScreen() {
  const router = useRouter();
  const [feedbackFor, setFeedbackFor] = useState<{ id: string; name: string } | null>(null);
  const { list, unlocked } = useIntroductions();
  const { stats } = useJourney();

  const hasMatches = unlocked.length > 0;
  const nextLocked = list.find((item) => !item.unlocked);

  return (
    <View style={styles.container}>
      <TopBar title="Introductions" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headline}>
          {hasMatches
            ? unlocked.length === 1
              ? 'One so far, chosen on purpose.'
              : `${unlocked.length} so far. All chosen on purpose.`
            : 'No introductions yet.'}
        </Text>
        <Text style={styles.subheadline}>
          {hasMatches
            ? 'Tap any introduction for the full compatibility breakdown.'
            : "Hand-picked introductions arrive once your Vyb is built. Until then, here's who's on Vyb."}
        </Text>

        {/* Unlocked matches */}
        {hasMatches && (
          <View style={styles.matchList}>
            {unlocked.map(({ id, status }) => {
              const p = matches[id];
              if (!p) return null;
              return (
                <View key={id} style={styles.matchCard}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => router.push(`/match/${id}` as any)}
                    style={styles.matchCardBody}
                  >
                    <View style={styles.avatarCircle}>
                      <Text style={styles.avatarInitials}>{p.initials}</Text>
                    </View>

                    <View style={styles.matchCardInfo}>
                      <View style={styles.nameScoreRow}>
                        <Text style={styles.matchName}>
                          {p.name}, {p.age}
                        </Text>
                        <View style={styles.scorePill}>
                          <Text style={styles.scoreText}>{p.score}%</Text>
                        </View>
                      </View>

                      <View style={styles.ratingRow}>
                        <StarRating value={p.stars} size={12} color={colors.coral} />
                        <Text style={styles.starsText}>{p.stars} / 5</Text>
                      </View>

                      <Text style={styles.detailText}>
                        {p.profession} · {p.city}
                      </Text>

                      <View
                        style={[
                          styles.statusBadge,
                          status === 'scheduled'
                            ? styles.statusBadgeScheduled
                            : styles.statusBadgeIntroduced,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusBadgeText,
                            status === 'scheduled'
                              ? styles.statusTextScheduled
                              : styles.statusTextIntroduced,
                          ]}
                        >
                          {introStatusLabel[status]}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>

                  {status === 'scheduled' && (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => setFeedbackFor({ id, name: p.name.split(' ')[0] })}
                      style={styles.feedbackBtn}
                    >
                      <Text style={styles.feedbackBtnText}>
                        Already met? Tell Vyb how it went
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* Locked Next Introduction */}
        {nextLocked ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push('/chat')}
            style={styles.lockedCard}
          >
            <View style={styles.lockedHeader}>
              <View style={styles.lockIconBox}>
                <Lock size={18} color={colors.textMuted} />
              </View>
              <View style={styles.lockedCol}>
                <Text style={styles.lockedTitle}>
                  {hasMatches ? 'Your next introduction' : 'Your first introduction'}
                </Text>
                <Text style={styles.lockedSubtitle}>
                  Arrives at {nextLocked.unlockAt}% built · you're at {stats.built}%
                </Text>
              </View>
            </View>

            <View style={styles.lockedTrack}>
              <View
                style={[
                  styles.lockedBar,
                  {
                    width: `${Math.min(
                      100,
                      Math.round((stats.built / nextLocked.unlockAt) * 100)
                    )}%`,
                  },
                ]}
              />
            </View>

            <Text style={styles.lockedCta}>Chat with Vyb to get there →</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.allUnlockedBox}>
            <Text style={styles.allUnlockedText}>
              I'd rather send you one right person than ten plausible ones. Your next introduction is
              being checked now.
            </Text>
          </View>
        )}

        {/* Who's on Vyb Section */}
        <View style={styles.whosSection}>
          {hasMatches && (
            <Text style={styles.sectionOverline}>MORE OF WHO'S ON VYB</Text>
          )}
          <WhoIsOnVyb />
        </View>
      </ScrollView>

      <FeedbackSheet
        open={feedbackFor !== null}
        onClose={() => setFeedbackFor(null)}
        name={feedbackFor?.name || ''}
        matchId={feedbackFor?.id}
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110,
  },
  headline: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.foreground,
    letterSpacing: -0.5,
  },
  subheadline: {
    marginTop: 6,
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 18,
  },
  matchList: {
    marginTop: 20,
    gap: 14,
  },
  matchCard: {
    borderRadius: 24,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  matchCardBody: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: 'rgba(124, 92, 191, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.violet,
  },
  matchCardInfo: {
    flex: 1,
  },
  nameScoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  matchName: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.foreground,
  },
  scorePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: colors.sun,
  },
  scoreText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.ink,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  starsText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.coral,
  },
  detailText: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },
  statusBadge: {
    marginTop: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeScheduled: {
    backgroundColor: 'rgba(235, 94, 85, 0.1)',
  },
  statusBadgeIntroduced: {
    backgroundColor: 'rgba(124, 92, 191, 0.1)',
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  statusTextScheduled: {
    color: colors.coral,
  },
  statusTextIntroduced: {
    color: colors.violet,
  },
  feedbackBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  feedbackBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.coral,
  },
  lockedCard: {
    marginTop: 20,
    padding: 18,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  lockedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  lockIconBox: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedCol: {
    flex: 1,
  },
  lockedTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.foreground,
  },
  lockedSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },
  lockedTrack: {
    marginTop: 14,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.secondary,
    overflow: 'hidden',
  },
  lockedBar: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.coral,
  },
  lockedCta: {
    marginTop: 12,
    fontSize: 12.5,
    fontWeight: '800',
    color: colors.coral,
  },
  allUnlockedBox: {
    marginTop: 20,
    padding: 18,
    borderRadius: 22,
    backgroundColor: colors.surface,
  },
  allUnlockedText: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 18,
  },
  whosSection: {
    marginTop: 28,
  },
  sectionOverline: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: colors.textMuted,
    marginBottom: 12,
  },
});
