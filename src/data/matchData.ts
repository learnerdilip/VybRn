import { MatchProfile, Plan, MatchStatus } from "../types";

type MatchSeed = Omit<MatchProfile, "stars" | "score">;

export const matchSeeds: MatchSeed[] = [
  {
    id: "1",
    name: "Ananya R.",
    age: 29,
    city: "Bengaluru",
    profession: "Product lead, health-tech",
    initials: "AR",
    intro:
      "I've spoken with Ananya at length. She reminds me of you in the way she handles disagreement — quickly, without drama.",
    dimensions: [
      {
        dim: "A1",
        stars: 4.5,
        detail: "You look for the same things in someone, and neither of you is rigid about a type.",
      },
      {
        dim: "A2",
        stars: 4,
        detail: "Both early risers who protect a slow Sunday. She's tidier than you are.",
      },
      {
        dim: "A3",
        stars: 5,
        detail: "You both say the hard thing early. Neither of you stores it up for later.",
      },
      {
        dim: "A4",
        stars: 4.5,
        detail: "Both of you trust quickly and neither reads a quiet evening as distance.",
      },
      {
        dim: "A5",
        stars: 5,
        detail: "Honesty is non-negotiable for both of you, even when it costs something.",
      },
      {
        dim: "A6",
        stars: 4,
        detail: "Similar comfort with affection; she's slightly more private about it in public.",
      },
      {
        dim: "A7",
        stars: 4.5,
        detail: "Full weeks, protected weekends, and a shared appetite for travel.",
      },
      {
        dim: "A8",
        stars: 4,
        detail: "She's warmer in a room than you are, and enjoys being the one who opens it up.",
      },
      {
        dim: "A9",
        stars: 5,
        detail: "Same timeline, same seriousness — both of you are looking for marriage, not options.",
      },
      {
        dim: "A10",
        stars: 4.5,
        detail: "Aligned on children, on splitting money openly, and on staying in the same city as family.",
      },
    ],
  },
  {
    id: "2",
    name: "Ishita M.",
    age: 31,
    city: "Mumbai",
    profession: "Corporate lawyer",
    initials: "IM",
    intro:
      "Ishita is a slightly different bet than Ananya — steadier pace, deeper roots. I wanted you to see both before you decide what you actually want.",
    dimensions: [
      {
        dim: "A1",
        stars: 4,
        detail: "She cares more about presentation than you do, and would probably raise your game.",
      },
      {
        dim: "A2",
        stars: 3.5,
        detail: "Later nights, slower mornings. Your six o'clock start would be hers only on holiday.",
      },
      {
        dim: "A3",
        stars: 3.5,
        detail: "She processes alone for a few hours, then talks. Day one of a disagreement will need patience from you.",
      },
      {
        dim: "A4",
        stars: 4,
        detail: "Trusting, but she takes longer to let someone all the way in.",
      },
      {
        dim: "A5",
        stars: 4.5,
        detail: "Strong shared line on honesty; she is more traditional about roles at home.",
      },
      {
        dim: "A6",
        stars: 4,
        detail: "Affectionate in private, reserved outside — close to your own instinct.",
      },
      {
        dim: "A7",
        stars: 4,
        detail: "Calmer weekends than yours — though she keeps up when you want to travel.",
      },
      {
        dim: "A8",
        stars: 4.5,
        detail: "Both of you are direct, dry and quietly observant in a group.",
      },
      {
        dim: "A9",
        stars: 5,
        detail: "Both certain about marriage, and equally unhurried about performing it.",
      },
      {
        dim: "A10",
        stars: 4.5,
        detail: "Same view on children, savings and keeping family in the same city.",
      },
    ],
  },
];

function withScores(seed: MatchSeed): MatchProfile {
  const avg = seed.dimensions.reduce((s, d) => s + d.stars, 0) / seed.dimensions.length;
  const stars = Math.round(avg * 10) / 10;
  return { ...seed, stars, score: Math.round((stars / 5) * 100) };
}

export const matches: Record<string, MatchProfile> = Object.fromEntries(
  matchSeeds.map((s) => [s.id, withScores(s)]),
);

export const matchList: { id: string; status: MatchStatus }[] = [
  { id: "1", status: "Feedback needed" },
  { id: "2", status: "New introduction" },
];

export const plans: Plan[] = [
  {
    id: "match",
    name: "Vyb Match",
    price: "₹9,999",
    duration: "3 months",
    blurb: "Start properly, with a matchmaker who actually knows you.",
    features: [
      "Your emotional profile, built in conversation",
      "Curated introductions from Vyb",
      "Unlimited matchmaker conversation",
    ],
    guaranteed: false,
    highlighted: false,
  },
  {
    id: "match-plus",
    name: "Vyb Match+",
    price: "₹24,999",
    duration: "6 months · Match guaranteed",
    blurb: "Our recommended plan, and the only one that carries the guarantee.",
    features: [
      "Everything in Vyb Match",
      "A dedicated human success advisor",
      "Advisor oversees your shortlist and coordinates meetings",
    ],
    guaranteed: true,
    highlighted: true,
  },
  {
    id: "select",
    name: "Vyb Select",
    price: "₹1,25,000+",
    duration: "Unlimited timeline",
    blurb: "For NRI and premium India clients.",
    features: [
      "Priority matching across the full global-Indian pool",
      "White-glove concierge support",
      "Introductions coordinated around your travel",
    ],
    guaranteed: false,
    highlighted: false,
  },
];

export const guaranteeLine =
  "No compatible match within 6 months on Vyb Match+? Your plan continues free until we find one.";

export const howItWorks = [
  {
    step: "01",
    title: "Talk to Vyb",
    body: "A real conversation, not a form. Ten minutes, and Vyb asks what a good matchmaker would.",
  },
  {
    step: "02",
    title: "Vyb builds your emotional profile",
    body: "How you argue, repair, love and plan — turned into something we can actually match on.",
  },
  {
    step: "03",
    title: "Two curated introductions in 7 days",
    body: "Free. Each one comes with a full compatibility breakdown, never a black box.",
  },
  {
    step: "04",
    title: "Choose a plan, and Vyb keeps working",
    body: "After every meeting you tell Vyb how it went, and the search gets sharper.",
  },
];

export const activityFeed = [
  {
    title: "New compatibility insight added",
    detail: "Vyb learned you value calm over quick fixes on a hard day.",
    time: "2 hours ago",
  },
  {
    title: "Your emotional profile updated",
    detail: "Refined after your check-in following the meeting with Ananya.",
    time: "Yesterday",
  },
  {
    title: "Introduction requested",
    detail: "Your advisor is coordinating a time with Ananya R.",
    time: "3 days ago",
  },
  {
    title: "Two curated introductions delivered",
    detail: "Ananya R. (92%) and Ishita M. (88%).",
    time: "Last week",
  },
];

export const welcomeSlides = [
  {
    title: "Meet Vyb, your matchmaker",
    body: "Not a filter, not a feed. A matchmaker who gets to know you properly and then goes looking.",
    tint: "coral" as const,
  },
  {
    title: "We go deeper than profiles",
    body: "How you argue, repair, love and plan. That's what compatibility is actually made of.",
    tint: "violet" as const,
  },
  {
    title: "Guaranteed compatibility, not guesswork",
    body: "Every introduction comes with a full compatibility breakdown. Never a black box.",
    tint: "sun" as const,
  },
];
