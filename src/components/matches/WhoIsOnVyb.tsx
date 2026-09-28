import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Pressable, Image } from "react-native";
import { useRouter } from "expo-router";
import { Sparkles, X } from "lucide-react-native";
import { BottomSheet } from "../shell/BottomSheet";
import { PillButton } from "../shell/PillButton";
import { useOnboarding } from "../../hooks/useOnboarding";
import { feedService } from "../../services/feedService";
import { feedApi } from "../../services/api";
import { FeedMember } from "../../types";
import { colors } from "../../theme/colors";
import { typography } from "../../theme/typography";
import { layout } from "../../theme/layout";

export function WhoIsOnVyb() {
  const router = useRouter();
  const { data } = useOnboarding();
  const members = feedService.getMembersForUser(data.gender);
  const [apiMembers, setApiMembers] = useState<FeedMember[]>([]);
  const [selectedMember, setSelectedMember] = useState<FeedMember | null>(null);

  useEffect(() => {
    let mounted = true;
    async function sync() {
      try {
        const res = await feedApi.getMemberFeed();
        if (mounted && res.data?.members?.length > 0) {
          setApiMembers(res.data.members.map((m: any) => ({
            ...m,
            photo: typeof m.photo === 'string' ? { uri: m.photo } : m.photo
          })));
        }
      } catch {}
    }
    sync();
    return () => { mounted = false; };
  }, []);

  const displayMembers = apiMembers.length > 0 ? apiMembers : members;

  return (
    <View style={styles.container}>
      {/* Top CTA Banner */}
      <View style={styles.banner}>
        <Sparkles size={20} color={colors.coral} style={styles.sparkleIcon} />
        <Text style={styles.bannerTitle}>None of these are yours yet.</Text>
        <Text style={styles.bannerBody}>
          I only introduce you to someone once I understand you properly. That takes a conversation, not a form.
        </Text>
        <View style={styles.bannerBtn}>
          <PillButton onPress={() => router.navigate("/reveal" as any)}>
            Build my Vyb so I get introduced
          </PillButton>
        </View>
      </View>

      {/* Explanatory callout */}
      <View style={styles.explainerCard}>
        <Text style={styles.explainerText}>
          <Text style={{ fontWeight: typography.weights.bold }}>This is who's on Vyb. </Text>
          Your introductions get hand-picked from people like this — once your Vyb is built, I'll know which of them actually fit you.
        </Text>
      </View>

      {/* Members Feed List */}
      <View style={styles.feedList}>
        {displayMembers.map((m) => (
          <Pressable
            key={m.id}
            onPress={() => setSelectedMember(m)}
            style={({ pressed }) => [styles.memberCard, pressed && { opacity: 0.95 }]}
          >
            <Image source={m.photo} style={styles.photo} resizeMode="cover" />

            <View style={styles.cardContent}>
              <Text style={styles.memberName}>
                {m.name}, {m.age}
              </Text>
              <Text style={styles.memberSubtitle}>
                {m.city} · {m.profession}
              </Text>

              <Text style={styles.memberQuote}>“{m.voice}”</Text>

              <View style={styles.tagsRow}>
                {m.tags.map((t) => (
                  <View key={t} style={styles.tagBadge}>
                    <Text style={styles.tagText}>{t}</Text>
                  </View>
                ))}
              </View>
            </View>
          </Pressable>
        ))}
      </View>

      {/* Member Details Bottom Sheet */}
      <BottomSheet
        open={Boolean(selectedMember)}
        onClose={() => setSelectedMember(null)}
      >
        {selectedMember ? (
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Image source={selectedMember.photo} style={styles.modalThumb} resizeMode="cover" />
              <View style={styles.modalTitleInfo}>
                <Text style={styles.modalName}>
                  {selectedMember.name}, {selectedMember.age}
                </Text>
                <Text style={styles.modalSubtitle}>
                  {selectedMember.city} · {selectedMember.profession}
                </Text>
              </View>
              <Pressable
                onPress={() => setSelectedMember(null)}
                style={styles.modalCloseBtn}
              >
                <X size={18} color={colors.ink} />
              </Pressable>
            </View>

            <Text style={styles.modalAbout}>{selectedMember.about}</Text>

            <Text style={styles.sectionHeader}>IN THEIR WORDS</Text>
            <Text style={styles.sectionText}>“{selectedMember.voice}”</Text>

            <Text style={styles.sectionHeader}>WHAT THEY'RE LOOKING FOR</Text>
            <Text style={styles.sectionText}>{selectedMember.looking}</Text>

            <View style={styles.disclaimerBox}>
              <Text style={styles.disclaimerText}>
                A glimpse of the community, not an introduction. Introductions come from me, with the full compatibility breakdown.
              </Text>
            </View>
          </View>
        ) : null}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    marginTop: 12,
  },
  banner: {
    backgroundColor: colors.card,
    borderRadius: layout.radii.xl,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    ...layout.shadows.soft,
  },
  sparkleIcon: {
    marginBottom: 8,
  },
  bannerTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.extrabold,
    color: colors.ink,
    textAlign: "center",
  },
  bannerBody: {
    fontSize: typography.sizes.sm,
    color: colors.mutedForeground,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 4,
  },
  bannerBtn: {
    width: "100%",
    marginTop: 16,
  },
  explainerCard: {
    backgroundColor: colors.surface,
    borderRadius: layout.radii.lg,
    padding: 16,
  },
  explainerText: {
    fontSize: typography.sizes.sm,
    color: colors.ink,
    lineHeight: 18,
  },
  feedList: {
    gap: 18,
  },
  memberCard: {
    backgroundColor: colors.card,
    borderRadius: layout.radii.xl,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    ...layout.shadows.soft,
  },
  photo: {
    width: "100%",
    height: 240,
  },
  cardContent: {
    padding: 16,
  },
  memberName: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.extrabold,
    color: colors.ink,
  },
  memberSubtitle: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  memberQuote: {
    fontSize: typography.sizes.sm,
    color: colors.ink,
    lineHeight: 18,
    marginTop: 10,
    fontStyle: "italic",
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 12,
  },
  tagBadge: {
    backgroundColor: colors.violetSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: layout.radii.full,
  },
  tagText: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.violetDeep,
  },
  modalContent: {
    paddingTop: 8,
    gap: 12,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  modalThumb: {
    width: 64,
    height: 64,
    borderRadius: 18,
  },
  modalTitleInfo: {
    flex: 1,
  },
  modalName: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.extrabold,
    color: colors.ink,
  },
  modalSubtitle: {
    fontSize: typography.sizes.xs,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  modalAbout: {
    fontSize: typography.sizes.sm,
    lineHeight: 20,
    color: colors.ink,
    marginTop: 4,
  },
  sectionHeader: {
    fontSize: 10,
    fontWeight: typography.weights.extrabold,
    letterSpacing: 1.2,
    color: colors.mutedForeground,
    marginTop: 6,
  },
  sectionText: {
    fontSize: typography.sizes.sm,
    lineHeight: 18,
    color: colors.ink,
  },
  disclaimerBox: {
    backgroundColor: colors.surface,
    padding: 14,
    borderRadius: layout.radii.md,
    marginTop: 8,
  },
  disclaimerText: {
    fontSize: typography.sizes.xs,
    color: colors.mutedForeground,
    lineHeight: 16,
  },
});
