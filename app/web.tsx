import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Check, ChevronDown, ChevronUp, Sparkles } from 'lucide-react-native';
import { TopBar } from '@/components/shell/TopBar';
import { PillButton } from '@/components/shell/PillButton';
import { StarRating } from '@/components/profile/StarRating';
import { guaranteeLine, howItWorks, plans } from '@/data/matchData';
import { dimensions } from '@/data/journeyData';
import { colors } from '@/theme/colors';

const previewCoverage = [82, 74, 66, 58, 44, 36, 24, 12, 0];

const comparisonRows = [
  { label: 'Curated introductions', values: ['Up to 4', 'Unlimited', 'Unlimited, global'] },
  { label: 'Full compatibility breakdown', values: ['Yes', 'Yes', 'Yes'] },
  { label: 'Conversation with Vyb', values: ['Unlimited', 'Unlimited', 'Unlimited'] },
  { label: 'Human success advisor', values: ['—', 'Dedicated', 'Concierge team'] },
  { label: 'Meetings coordinated for you', values: ['—', 'Yes', 'Around your travel'] },
  { label: 'Match guarantee', values: ['—', '6 months', "Until you're matched"] },
  { label: 'Family conversations supported', values: ['—', 'Yes', 'Yes'] },
];

const faqs = [
  {
    q: 'How is this different from a matrimony site?',
    a: 'Matrimony sites hand you a search box. Vyb behaves like a matchmaker: it gets to know how you argue, repair, love and plan, then brings you a small number of people worth meeting — each with the reasoning shown.',
  },
  {
    q: 'What do I actually have to do?',
    a: 'Talk. About two hours of conversation spread over seven days, in short sessions whenever you have ten minutes. Your understanding meter fills as you go, so you can always see how well Vyb knows you.',
  },
  {
    q: 'Do you use caste, horoscope or income filters?',
    a: 'Only if they matter to you. You tell Vyb what weight to give community, kundli and stability, and it respects that without making it the whole story.',
  },
  {
    q: 'Is my conversation private?',
    a: 'Your conversation is yours. Introductions show compatibility reasoning, never your transcript, and nothing is shared with family without you asking for it.',
  },
  {
    q: 'How does the guarantee work?',
    a: guaranteeLine,
  },
  {
    q: 'Can my parents be involved?',
    a: "Yes. On the 6-month plan your advisor can speak to family directly once you've met someone you like, so the conversation at home is easier.",
  },
];

export default function WebPreviewScreen() {
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  return (
    <View style={styles.container}>
      <TopBar title="vybmatch.ai" backTo="/home" />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.heroSection}>
          <Text style={styles.heroPre}>THE MATCHMAKER IN YOUR POCKET</Text>
          <Text style={styles.heroTitle}>
            Compatibility built from how you actually connect.
          </Text>
          <Text style={styles.heroSub}>
            For marriage-minded Indians tired of cold filters, biodatas and endless profiles. Two curated introductions free in your 7-day trial.
          </Text>
          <View style={styles.heroCta}>
            <PillButton onPress={() => router.push('/')}>Launch app demo</PillButton>
          </View>
        </View>

        {/* How It Works */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How Vyb works</Text>
          <View style={styles.howCards}>
            {howItWorks.map((item, idx) => (
              <View key={item.title} style={styles.howCard}>
                <View style={styles.stepNum}>
                  <Text style={styles.stepNumText}>0{idx + 1}</Text>
                </View>
                <Text style={styles.howTitle}>{item.title}</Text>
                <Text style={styles.howDetail}>{item.body}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 10 Areas of Understanding */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ten areas of your Vyb</Text>
          <Text style={styles.sectionDesc}>
            Vyb builds a deep psychological profile across 10 vital marital dimensions.
          </Text>
          <View style={styles.dimList}>
            {dimensions.map((dim, i) => (
              <View key={dim.id} style={styles.dimRow}>
                <View style={styles.dimInfo}>
                  <Text style={styles.dimShort}>{dim.short}</Text>
                  <Text style={styles.dimChapter}>{dim.chapter}</Text>
                </View>
                <View style={styles.dimBarWrapper}>
                  <View
                    style={[
                      styles.dimBarFill,
                      { width: `${previewCoverage[i] || 30}%` },
                    ]}
                  />
                </View>
                <Text style={styles.dimPercent}>{previewCoverage[i] || 30}%</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Plans Comparison */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Plans & Membership</Text>
          <View style={styles.plansSummary}>
            {plans.map((p) => (
              <View key={p.id} style={styles.planCol}>
                <Text style={styles.planColName}>{p.name}</Text>
                <Text style={styles.planColPrice}>{p.price}</Text>
                <Text style={styles.planColDuration}>{p.duration}</Text>
              </View>
            ))}
          </View>

          <View style={styles.comparisonTable}>
            {comparisonRows.map((row) => (
              <View key={row.label} style={styles.tableRow}>
                <Text style={styles.tableLabel}>{row.label}</Text>
                <View style={styles.tableValues}>
                  <Text style={styles.valCol}>{row.values[0]}</Text>
                  <Text style={[styles.valCol, styles.valFeatured]}>
                    {row.values[1]}
                  </Text>
                  <Text style={styles.valCol}>{row.values[2]}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Guarantee Callout */}
        <View style={styles.guaranteeBox}>
          <Sparkles size={20} color={colors.sun} />
          <Text style={styles.guaranteeText}>{guaranteeLine}</Text>
        </View>

        {/* FAQ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          <View style={styles.faqList}>
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <TouchableOpacity
                  key={faq.q}
                  activeOpacity={0.8}
                  onPress={() => toggleFaq(idx)}
                  style={styles.faqItem}
                >
                  <View style={styles.faqHeader}>
                    <Text style={styles.faqQ}>{faq.q}</Text>
                    {isOpen ? (
                      <ChevronUp size={18} color={colors.coral} />
                    ) : (
                      <ChevronDown size={18} color={colors.textMuted} />
                    )}
                  </View>
                  {isOpen && <Text style={styles.faqA}>{faq.a}</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footerSection}>
          <Text style={styles.footerTitle}>Vyb</Text>
          <Text style={styles.footerTagline}>vybmatch.ai · Designed for commitment</Text>
        </View>
      </ScrollView>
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
  heroSection: {
    paddingVertical: 20,
  },
  heroPre: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    color: colors.coral,
  },
  heroTitle: {
    marginTop: 8,
    fontSize: 28,
    fontWeight: '900',
    color: colors.foreground,
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  heroSub: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 22,
    color: colors.textMuted,
  },
  heroCta: {
    marginTop: 20,
  },
  section: {
    marginTop: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.foreground,
  },
  sectionDesc: {
    marginTop: 4,
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 18,
  },
  howCards: {
    marginTop: 16,
    gap: 12,
  },
  howCard: {
    padding: 18,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(235, 94, 85, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  stepNumText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.coral,
  },
  howTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.foreground,
  },
  howDetail: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  dimList: {
    marginTop: 16,
    gap: 10,
  },
  dimRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  dimInfo: {
    width: 100,
  },
  dimShort: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.foreground,
  },
  dimChapter: {
    fontSize: 10,
    color: colors.textMuted,
  },
  dimBarWrapper: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.secondary,
    overflow: 'hidden',
  },
  dimBarFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.coral,
  },
  dimPercent: {
    width: 35,
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    textAlign: 'right',
  },
  plansSummary: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  planCol: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  planColName: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.foreground,
  },
  planColPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.coral,
    marginTop: 4,
  },
  planColDuration: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  comparisonTable: {
    marginTop: 14,
    borderRadius: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  tableRow: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tableLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.foreground,
  },
  tableValues: {
    flexDirection: 'row',
    marginTop: 4,
    justifyContent: 'space-between',
  },
  valCol: {
    fontSize: 11,
    color: colors.textMuted,
    flex: 1,
    textAlign: 'center',
  },
  valFeatured: {
    color: colors.coral,
    fontWeight: '700',
  },
  guaranteeBox: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(244, 162, 97, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(244, 162, 97, 0.3)',
  },
  guaranteeText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    color: colors.foreground,
  },
  faqList: {
    marginTop: 14,
    gap: 10,
  },
  faqItem: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  faqQ: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.foreground,
  },
  faqA: {
    marginTop: 8,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.textMuted,
  },
  footerSection: {
    marginTop: 40,
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.coral,
  },
  footerTagline: {
    marginTop: 4,
    fontSize: 12,
    color: colors.textMuted,
  },
});
