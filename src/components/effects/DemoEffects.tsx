import { useEffect } from 'react';
import { useJourney } from '@/hooks/useJourney';
import { useDemo } from '@/hooks/useDemo';
import { useIntroductions } from '@/hooks/useIntroductions';
import { matches } from '@/data/matchData';

/**
 * Headless effect runner that turns progress into user-visible updates:
 * - Introductions arriving as the Vyb reaches unlock thresholds (30% and 65%)
 * - Milestones logged in the activity feed (25%, 50%, 75%, 100%)
 * - Trial reminders on Day 6 and Day 7
 */
export function DemoEffects() {
  const { stats, hydrated: journeyHydrated } = useJourney();
  const demo = useDemo();
  const { list } = useIntroductions();
  const announced = demo.state.announced;

  useEffect(() => {
    if (!journeyHydrated || !demo.hydrated) return;

    // Introductions arriving as Vyb gets built
    for (const intro of list) {
      const key = `intro-${intro.id}`;
      if (!intro.unlocked || announced.includes(key)) continue;
      const profile = matches[intro.id];
      if (!profile) continue;

      demo.markAnnounced(key);
      demo.notify({
        title: 'A curated introduction is ready',
        body: `${profile.name}, ${profile.age} — ${profile.stars}/5 overall match. Tap for the full breakdown.`,
        to: `/match/${intro.id}`,
      });
      demo.logActivity(
        'New curated introduction',
        `${profile.name} — chosen because of how you two line up across the ten areas.`
      );
    }

    // Build milestones
    for (const milestone of [25, 50, 75, 100]) {
      const key = `built-${milestone}`;
      if (stats.built < milestone || announced.includes(key)) continue;

      demo.markAnnounced(key);
      demo.logActivity(
        `Your Vyb is ${milestone}% built`,
        milestone === 100
          ? 'All ten areas covered. My confidence in your shortlist is at its highest.'
          : 'Every answer narrows who I bring you.'
      );
    }

    // Trial reminders
    if (demo.day >= 6 && !demo.plan) {
      const key = `trial-day-${demo.day}`;
      if (!announced.includes(key)) {
        demo.markAnnounced(key);
        demo.notify({
          title: demo.day === 7 ? 'Your trial ends today' : 'One day left in your trial',
          body: "Pick a plan and I'll keep looking — the 6-month plan carries the guarantee.",
          to: '/paywall',
        });
      }
    }
  }, [journeyHydrated, demo.hydrated, list, stats.built, announced, demo.day, demo.plan]);

  return null;
}
