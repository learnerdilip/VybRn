import { Dimension, DimensionId, JourneyTurn, Signal } from "../types/journey";

export const dimensions: Dimension[] = [
  { id: "A1", chapter: "What catches your eye", short: "Attraction" },
  { id: "A2", chapter: "How you actually live", short: "Daily life" },
  { id: "A3", chapter: "How you argue & make up", short: "Arguing & repair" },
  { id: "A4", chapter: "Closeness, trust & space", short: "Closeness" },
  { id: "A5", chapter: "Respect & honesty", short: "Respect" },
  { id: "A6", chapter: "Affection & closeness", short: "Affection" },
  {
    id: "A7",
    chapter: "Your week & what's practical",
    short: "Practical life",
  },
  { id: "A8", chapter: "Who you are day to day", short: "Personality" },
  { id: "A9", chapter: "Being with someone", short: "Commitment" },
  {
    id: "A10",
    chapter: "Values, family & the future",
    short: "Values & future",
  },
];

export const weightsByDim: Record<DimensionId, number[]> = {
  A1: [3.0, 2.65, 2.65, 3.0, 3.0, 2.65],
  A2: [3.35, 3.0, 3.0, 3.0, 2.65, 3.0],
  A3: [5.0, 5.0, 4.65, 4.65, 4.0, 4.0],
  A4: [5.0, 4.65, 4.65, 4.0, 4.65, 4.0],
  A5: [5.0, 4.65, 4.3, 5.0, 4.0, 4.3],
  A6: [4.0, 4.0, 3.35, 3.65, 4.0, 3.65],
  A7: [4.35, 4.0, 4.0, 4.65, 4.35, 4.0],
  A8: [4.35, 4.35, 4.0, 4.0, 4.65, 4.0],
  A9: [4.65, 4.65, 4.0, 4.0, 4.35, 4.35],
  A10: [4.65, 4.65, 4.0, 4.0, 4.0, 4.35],
};

export const signals: Signal[] = dimensions.flatMap((d) =>
  weightsByDim[d.id].map((weight, i) => ({
    id: `${d.id}.S${i + 1}`,
    dim: d.id,
    weight,
  })),
);

export const TOTAL_SIGNAL_WEIGHT = signals.reduce(
  (sum, s) => sum + s.weight,
  0,
);

export const signupTurns: JourneyTurn[] = [
  {
    id: "s-opening",
    dim: "A9",
    signal: "A9.S1",
    style: "direct",
    question: "",
    quickReplies: [],
    ack: "",
  },
  {
    id: "s-conflict",
    dim: "A3",
    signal: "A3.S1",
    style: "direct",
    question: "",
    quickReplies: [],
    ack: "",
  },
  {
    id: "s-repair",
    dim: "A3",
    signal: "A3.S2",
    style: "direct",
    question: "",
    quickReplies: [],
    ack: "",
  },
  {
    id: "s-closeness",
    dim: "A4",
    signal: "A4.S1",
    style: "direct",
    question: "",
    quickReplies: [],
    ack: "",
  },
  {
    id: "s-ambition",
    dim: "A7",
    signal: "A7.S5",
    style: "direct",
    question: "",
    quickReplies: [],
    ack: "",
  },
  {
    id: "s-pace",
    dim: "A2",
    signal: "A2.S1",
    style: "direct",
    question: "",
    quickReplies: [],
    ack: "",
  },
  {
    id: "s-family",
    dim: "A10",
    signal: "A10.S2",
    style: "direct",
    question: "",
    quickReplies: [],
    ack: "",
  },
  {
    id: "s-support",
    dim: "A8",
    signal: "A8.S5",
    style: "direct",
    question: "",
    quickReplies: [],
    ack: "",
  },
  {
    id: "s-dealbreakers",
    dim: "A5",
    signal: "A5.S1",
    style: "direct",
    question: "",
    quickReplies: [],
    ack: "",
  },
];

export const journeyTurns: JourneyTurn[] = [
  /* ---------- 1 · What catches your eye ---------- */
  {
    id: "a1-1",
    dim: "A1",
    signal: "A1.S1",
    style: "hot-take",
    question:
      "Hot take: a soft dad bod beats a rigid six-pack for cuddling. True, or are we lying to ourselves?",
    quickReplies: ["Hard agree", "Six-pack, sorry", "Somewhere in between"],
    ack: "Good, that's honest. Nobody has to pretend looks don't matter with me.",
  },
  {
    id: "a1-2",
    dim: "A1",
    signal: "A1.S2",
    style: "projective",
    question:
      "A friend starts seeing someone dressed head-to-toe in designer logos. Power couple, or way too flashy?",
    quickReplies: [
      "Power couple",
      "Way too flashy",
      "Depends if it suits them",
    ],
    ack: "Noted. How you read status tells me a lot about who'd feel like your kind of person.",
  },
  {
    id: "a1-3",
    dim: "A1",
    signal: "A1.S3",
    style: "rapid-fire",
    question:
      "Quick choice: someone who takes an hour to look perfect, or someone in jeans in five minutes, slightly messy?",
    quickReplies: ["The perfect hour", "Five-minute jeans", "Honestly, either"],
    ack: "Clear. Grooming expectations are a daily thing, so worth getting right.",
  },
  {
    id: "a1-4",
    dim: "A1",
    signal: "A1.S4",
    style: "situation",
    question:
      "Setting up your best friend: someone who's their exact physical type, or someone with great energy who looks nothing like it?",
    quickReplies: ["Their exact type", "Great energy", "Energy, then looks"],
    ack: "Useful. How you'd advise a friend usually reveals your own baseline.",
  },
  {
    id: "a1-5",
    dim: "A1",
    signal: "A1.S5",
    style: "direct",
    question:
      "Let's be real — does height actually matter to you, or is that just an internet cliché?",
    quickReplies: [
      "It matters",
      "It's a cliché",
      "A little, not a dealbreaker",
    ],
    ack: "Thank you for saying it plainly. I'd rather filter honestly than politely.",
  },
  {
    id: "a1-6",
    dim: "A1",
    signal: "A1.S6",
    style: "situation",
    late: true,
    question:
      "A 10-out-of-10 crush chews with their mouth open. Still attractive, or instantly ruined?",
    quickReplies: ["Instantly ruined", "Still attractive", "I'd say something"],
    ack: "Noted — that tells me whether looks or manners win when they collide.",
  },

  /* ---------- 2 · How you actually live ---------- */
  {
    id: "a2-1",
    dim: "A2",
    signal: "A2.S1",
    style: "direct",
    question:
      "Be honest: snoozing three times and rushing out, or up before sunrise with warm water and a walk?",
    quickReplies: [
      "Snooze, always",
      "Up before sunrise",
      "Depends on the week",
    ],
    ack: "Small thing, big effect. Mismatched mornings are a slow leak in a marriage.",
  },
  {
    id: "a2-2",
    dim: "A2",
    signal: "A2.S2",
    style: "hot-take",
    question:
      "Hot take: leaving dishes in the sink overnight is a crime against humanity. Or is it just not that deep?",
    quickReplies: ["It's a crime", "Not that deep", "Depends how many"],
    ack: "Got it. Mess tolerance causes more real arguments than anything romantic.",
  },
  {
    id: "a2-3",
    dim: "A2",
    signal: "A2.S3",
    style: "situation",
    question:
      "Rainy Sunday. Are we deep-cleaning the house, or in pyjamas watching something all day without moving?",
    quickReplies: ["Deep-clean", "Pyjamas, all day", "Bit of both"],
    ack: "Noted. Knowing how you rest matters as much as knowing how you work.",
  },
  {
    id: "a2-4",
    dim: "A2",
    signal: "A2.S4",
    style: "rapid-fire",
    question:
      "Quick choice: dinner out on a Tuesday, or staying in and cooking? What's your default Tuesday energy?",
    quickReplies: ["Out", "In, cooking", "In, ordering"],
    ack: "A mundane Tuesday tells me more than a big Saturday ever could.",
  },
  {
    id: "a2-5",
    dim: "A2",
    signal: "A2.S5",
    style: "projective",
    question:
      "You know couples who do four museums a day on holiday? Aspiring to be them, or do they need a nap?",
    quickReplies: ["Aspiring", "They need a nap", "Two museums, then chai"],
    ack: "Clear. Travel pace is where couples find out how different they are.",
  },
  {
    id: "a2-6",
    dim: "A2",
    signal: "A2.S6",
    style: "situation",
    late: true,
    question:
      "Your partner wants to start a 6 AM run club with you. Buying new shoes, or telling them to enjoy it alone?",
    quickReplies: ["Buying the shoes", "Enjoy it alone", "I'd try, twice"],
    ack: "Noted — that shows how far your routine bends for someone you like.",
  },

  /* ---------- 3 · How you argue & make up ---------- */
  {
    id: "a3-1",
    dim: "A3",
    signal: "A3.S1",
    style: "hot-take",
    question:
      "Hot take: needing a full day of silence after a fight is a red flag, not healthy space. Hard agree, or unfair?",
    quickReplies: ["Hard agree", "That's unfair", "Depends on the fight"],
    ack: "Good. How long you can sit in an unresolved argument is one of my strongest signals.",
  },
  {
    id: "a3-2",
    dim: "A3",
    signal: "A3.S2",
    style: "situation",
    question:
      "Post-argument reality check: are you the one breaking the tension with a meme, or waiting for their sorry?",
    quickReplies: [
      "I send the meme",
      "I wait for sorry",
      "I just carry on normally",
    ],
    ack: "Repair speed matters more than fight frequency. I'll match your rhythm.",
  },
  {
    id: "a3-3",
    dim: "A3",
    signal: "A3.S3",
    style: "projective",
    question:
      "You see someone snap at their partner in public over something tiny. What's your gut reaction?",
    quickReplies: [
      "That's not okay",
      "They're having a bad day",
      "I'd be mortified",
    ],
    ack: "Thank you. Judging a stranger tells me your own line on respect.",
  },
  {
    id: "a3-4",
    dim: "A3",
    signal: "A3.S4",
    style: "direct",
    question:
      'A friend calls you out for forgetting a favour. Do you explain why it happened, or just say "totally dropped the ball"?',
    quickReplies: ["Dropped the ball, my bad", "I'd explain", "Both, honestly"],
    ack: "Appreciate the honesty. Owning it early is half of what makes repair stick.",
  },
  {
    id: "a3-5",
    dim: "A3",
    signal: "A3.S5",
    style: "situation",
    question:
      "Assembling flat-pack furniture together, you realise you fixed a piece backwards. Admit it, or quietly fix it first?",
    quickReplies: [
      "Admit it straight away",
      "Quietly fix it",
      "Blame the instructions",
    ],
    ack: "Noted. Working as a team on something small predicts the big stuff.",
  },
  {
    id: "a3-6",
    dim: "A3",
    signal: "A3.S6",
    style: "situation",
    late: true,
    question:
      "A restaurant cancels your anniversary table and blames you. Ask for the manager, or laugh and find street food?",
    quickReplies: [
      "Ask for the manager",
      "Laugh it off",
      "Complain, then street food",
    ],
    ack: "Useful cross-check — that's you outside a relationship, which is the truer version.",
  },

  /* ---------- 4 · Closeness, trust & space ---------- */
  {
    id: "a4-1",
    dim: "A4",
    signal: "A4.S1",
    style: "hot-take",
    question:
      "Hot take: week-long solo trips with your own friends are completely healthy — or secretly asking for trouble?",
    quickReplies: [
      "Totally healthy",
      "Asking for trouble",
      "Fine, with a call each day",
    ],
    ack: "Got it. How much space feels safe is something I match rather than judge.",
  },
  {
    id: "a4-2",
    dim: "A4",
    signal: "A4.S2",
    style: "situation",
    question:
      "Your partner leaves their phone unlocked and takes a long shower. Does your brain even register it?",
    quickReplies: ["Doesn't register", "Tiny urge to look", "I'd look"],
    ack: "Thank you for not giving me the polished answer. That's real trust data.",
  },
  {
    id: "a4-3",
    dim: "A4",
    signal: "A4.S3",
    style: "rapid-fire",
    question:
      "Rapid-fire: someone new. Do you expect a good-morning message every single day, or does that feel exhausting?",
    quickReplies: [
      "Every day, please",
      "That's exhausting",
      "Most days is nice",
    ],
    ack: "Clear. Reassurance needs aren't a flaw — they're a spec I match on.",
  },
  {
    id: "a4-4",
    dim: "A4",
    signal: "A4.S4",
    style: "projective",
    question:
      'A friend cancels date night just to lie on the sofa alone. "Good for them", or "ouch, their partner must be hurt"?',
    quickReplies: [
      "Good for them",
      "Their partner's hurt",
      "Depends how often",
    ],
    ack: "Noted. That's how you'd feel when someone you love needs a night off you.",
  },
  {
    id: "a4-5",
    dim: "A4",
    signal: "A4.S5",
    style: "situation",
    question:
      "You sent a time-sensitive message. They're active online, no reply. Annoyed, spiralling a bit, or unfazed?",
    quickReplies: ["Unfazed", "Annoyed", "Spiralling, a bit"],
    ack: "Honest. I'll look for someone whose habits don't poke that particular spot.",
  },
  {
    id: "a4-6",
    dim: "A4",
    signal: "A4.S6",
    style: "situation",
    late: true,
    question:
      "A big promotion means a year in another city. Do you assume your partner works out how to come, or assume long distance?",
    quickReplies: ["They'd come", "Long distance", "We'd decide together"],
    ack: "Good cross-check on how joined-up you expect two lives to be.",
  },

  /* ---------- 5 · Respect & honesty ---------- */
  {
    id: "a5-1",
    dim: "A5",
    signal: "A5.S1",
    style: "hot-take",
    question:
      "Hot take: small white lies keep the peace and every healthy couple tells them. Or is only brutal honesty acceptable?",
    quickReplies: [
      "White lies are fine",
      "Brutal honesty only",
      "Depends what about",
    ],
    ack: "Clear. Honesty standards are where I refuse to compromise for you.",
  },
  {
    id: "a5-2",
    dim: "A5",
    signal: "A5.S2",
    style: "situation",
    question:
      'Your partner texting an ex to "catch up" — dealbreaker. But if it were you, would you argue it\'s innocent?',
    quickReplies: [
      "Fair point, I would",
      "No, same rule both ways",
      "It's fine either way",
    ],
    ack: "That takes self-awareness to answer. Consistency is what I'm actually reading.",
  },
  {
    id: "a5-3",
    dim: "A5",
    signal: "A5.S3",
    style: "projective",
    question:
      "A friend admits an emotional affair, ended it, and won't tell their partner. Advise them to confess, or take it to the grave?",
    quickReplies: [
      "Confess",
      "Take it to the grave",
      "Only if it could resurface",
    ],
    ack: "Noted. How you handle someone else's guilt says a lot about your own lines.",
  },
  {
    id: "a5-4",
    dim: "A5",
    signal: "A5.S4",
    style: "rapid-fire",
    question:
      "Quick choice: a partner who shouts then apologises five minutes later, or one who goes icy and silent for two days?",
    quickReplies: ["Shouts, then sorry", "Icy silence", "Neither, honestly"],
    ack: "Thank you. Neither is good — knowing which you can survive matters.",
  },
  {
    id: "a5-5",
    dim: "A5",
    signal: "A5.S5",
    style: "direct",
    question:
      "When something ends, do you land on timing and their part — or do you dissect what you did wrong?",
    quickReplies: ["Mostly what I did wrong", "Mostly timing", "A bit of both"],
    ack: "Good answer. Being able to look at your own part predicts repair later.",
  },
  {
    id: "a5-6",
    dim: "A5",
    signal: "A5.S6",
    style: "situation",
    late: true,
    question:
      "You scratch a parked car and nobody saw. Leaving a note, or driving off quietly?",
    quickReplies: [
      "Leaving a note",
      "Driving off",
      "Waiting to see if anyone comes",
    ],
    ack: "Integrity outside a relationship is the truest version of it. Noted.",
  },

  /* ---------- 6 · Affection & closeness ---------- */
  {
    id: "a6-1",
    dim: "A6",
    signal: "A6.S1",
    style: "hot-take",
    question:
      "Hot take: couples getting handsy in public is embarrassing for everyone. Or should people mind their own business?",
    quickReplies: [
      "Embarrassing",
      "Mind your business",
      "Hand-holding, that's it",
    ],
    ack: "Noted. Public-private mismatch causes more awkwardness than people admit.",
  },
  {
    id: "a6-2",
    dim: "A6",
    signal: "A6.S2",
    style: "situation",
    question:
      "After a brutal day, what fixes your mood — them quietly sorting dinner, or just sitting and listening to you vent?",
    quickReplies: ["Sorting dinner", "Listening", "Leaving me alone"],
    ack: "Good. That's your love language without either of us using the phrase.",
  },
  {
    id: "a6-3",
    dim: "A6",
    signal: "A6.S3",
    style: "rapid-fire",
    question:
      "Quick choice: an expensive watch or jewellery, or a handwritten letter that makes you cry?",
    quickReplies: ["The letter", "The watch", "Both, obviously"],
    ack: "Clear. I'll look for someone whose instinct for gifts matches yours.",
  },
  {
    id: "a6-4",
    dim: "A6",
    signal: "A6.S4",
    style: "projective",
    question:
      "A friend schedules intimacy with their partner every Thursday because life is busy. Smart adulting, or kills the romance?",
    quickReplies: [
      "Smart adulting",
      "Kills the romance",
      "Whatever works for them",
    ],
    ack: "Thank you. Being able to talk about this matters more than any answer.",
  },
  {
    id: "a6-5",
    dim: "A6",
    signal: "A6.S5",
    style: "direct",
    question:
      "Watching something on the sofa: legs thrown over them the whole time, or your own cushion, please?",
    quickReplies: [
      "Legs over them",
      "My own cushion",
      "Starts close, drifts apart",
    ],
    ack: "Noted. Everyday closeness is a habit two people either share or negotiate.",
  },
  {
    id: "a6-6",
    dim: "A6",
    signal: "A6.S6",
    style: "situation",
    late: true,
    question:
      "Your partner turns up at your office with coffee, unannounced. Swooning, or slightly annoyed they broke your flow?",
    quickReplies: ["Swooning", "Slightly annoyed", "Sweet, but message first"],
    ack: "Useful cross-check on how much attention you actually enjoy.",
  },

  /* ---------- 7 · Your week & what's practical ---------- */
  {
    id: "a7-1",
    dim: "A7",
    signal: "A7.S1",
    style: "hot-take",
    question:
      "Hot take: a ₹15,000 tasting menu is a beautiful memory — or a scam when the best kebabs cost ₹200?",
    quickReplies: ["Beautiful memory", "It's a scam", "Once a year"],
    ack: "Got it. Spend-save gaps are workable; hidden ones aren't.",
  },
  {
    id: "a7-2",
    dim: "A7",
    signal: "A7.S2",
    style: "situation",
    question:
      "₹50 lakh lands tomorrow. Investing it aggressively, or booking flights and treating everyone before anyone talks you out of it?",
    quickReplies: ["Investing it", "Flights and friends", "Half and half"],
    ack: "Noted. Windfall instinct shows future-thinking without the guilt of a budget question.",
  },
  {
    id: "a7-3",
    dim: "A7",
    signal: "A7.S3",
    style: "projective",
    question:
      "A friend has serious credit card debt but is still out every weekend. Quietly judging, or you get it?",
    quickReplies: ["Quietly judging", "I get it", "I'd say something kindly"],
    ack: "Clear. Money anxiety is easier to read through someone else's story.",
  },
  {
    id: "a7-4",
    dim: "A7",
    signal: "A7.S4",
    style: "direct",
    question:
      "Rooted in your city for good, or would you pack up for another country for the right opportunity?",
    quickReplies: ["Rooted here", "I'd move anywhere", "For the right reason"],
    ack: "Useful. I'll tell you upfront if someone I like is a geography stretch.",
  },
  {
    id: "a7-5",
    dim: "A7",
    signal: "A7.S5",
    style: "rapid-fire",
    question:
      "Rapid-fire: a partner obsessively building something big, or one who logs off at six so you can enjoy life?",
    quickReplies: [
      "Building something big",
      "Logs off at six",
      "Ambitious, with boundaries",
    ],
    ack: "Noted. Ambition mismatch is quiet at first and loud by year three.",
  },
  {
    id: "a7-6",
    dim: "A7",
    signal: "A7.S6",
    style: "situation",
    late: true,
    question:
      "Your partner wants to quit a stable job for a risky venture. Biggest cheerleader, or stressed about the EMIs?",
    quickReplies: [
      "Cheerleader",
      "Stressed about EMIs",
      "Yes, with a runway plan",
    ],
    ack: "Good cross-check — risk tolerance changes when you're footing the bill.",
  },

  /* ---------- 8 · Who you are day to day ---------- */
  {
    id: "a8-1",
    dim: "A8",
    signal: "A8.S1",
    style: "situation",
    question:
      "Your partner gets a work dinner invite. Do you want to be the supportive plus-one, or begging to stay home?",
    quickReplies: [
      "Supportive plus-one",
      "Begging to stay home",
      "I'd go, then leave early",
    ],
    ack: "Clear. Social energy mismatch is a quiet, daily friction, so I take it seriously.",
  },
  {
    id: "a8-2",
    dim: "A8",
    signal: "A8.S2",
    style: "projective",
    question:
      'A friend complains in the group chat that everyone\'s "too sensitive" now. Do you agree, or think people are just setting boundaries?',
    quickReplies: ["I agree", "They're setting boundaries", "Bit of both"],
    ack: "Noted, gently. How much slack you give people shows up everywhere in a marriage.",
  },
  {
    id: "a8-3",
    dim: "A8",
    signal: "A8.S3",
    style: "hot-take",
    question:
      "Hot take: spontaneous road trips sound romantic, but zero plans and a clean house is vastly superior.",
    quickReplies: ["Hard agree", "Road trip, always", "Depends on my week"],
    ack: "Got it. Spontaneity gaps are fine — as long as both people know the score.",
  },
  {
    id: "a8-4",
    dim: "A8",
    signal: "A8.S4",
    style: "rapid-fire",
    question:
      "Rapid-fire: to fully recharge on a Sunday, do you need zero people, or your favourite people at brunch?",
    quickReplies: ["Zero people", "Brunch, please", "One person, low key"],
    ack: "Clear. I'll look for someone whose recharge doesn't drain yours.",
  },
  {
    id: "a8-5",
    dim: "A8",
    signal: "A8.S5",
    style: "direct",
    question:
      "You spill chai on your shirt right before a video call. Laughing it off, or quietly panicking?",
    quickReplies: [
      "Laughing it off",
      "Quietly panicking",
      "Annoyed for an hour",
    ],
    ack: "Thank you. How small things land tells me what a hard day looks like on you.",
  },
  {
    id: "a8-6",
    dim: "A8",
    signal: "A8.S6",
    style: "situation",
    late: true,
    question:
      "Your partner invites their best friend to stay on your sofa for a week. Excited to host, or worried about your peace?",
    quickReplies: [
      "Excited to host",
      "Worried about my peace",
      "Three days, fine",
    ],
    ack: "Good cross-check on your social battery when someone actually tests it.",
  },

  /* ---------- 9 · Being with someone ---------- */
  {
    id: "a9-1",
    dim: "A9",
    signal: "A9.S1",
    style: "hot-take",
    question:
      'Hot take: "settling down" means merging lives completely — or does it just mean finding your person and carrying on?',
    quickReplies: [
      "Merging completely",
      "Finding my person",
      "Somewhere between",
    ],
    ack: "Good. That word means different things to different families, so I ask directly.",
  },
  {
    id: "a9-2",
    dim: "A9",
    signal: "A9.S2",
    style: "situation",
    question:
      "A year in with someone wonderful, and they don't want to think about marriage for five years. Dealbreaker, or fine?",
    quickReplies: ["Dealbreaker", "Totally fine", "I'd want a real timeline"],
    ack: "Clear. I won't introduce you to someone on a completely different clock.",
  },
  {
    id: "a9-3",
    dim: "A9",
    signal: "A9.S3",
    style: "rapid-fire",
    question:
      "Quick thought: married couples with completely separate bank accounts — smart independence, or a trust problem?",
    quickReplies: [
      "Smart independence",
      "A trust problem",
      "Joint plus separate",
    ],
    ack: "Noted. I'll look for someone who won't find your version strange.",
  },
  {
    id: "a9-4",
    dim: "A9",
    signal: "A9.S4",
    style: "projective",
    question:
      'A friend invites their ex to the wedding because they "ended on good terms". How mature, or deeply weird?',
    quickReplies: ["How mature", "Deeply weird", "Fine if everyone knows"],
    ack: "Useful. Boundaries around the past matter more than the past itself.",
  },
  {
    id: "a9-5",
    dim: "A9",
    signal: "A9.S5",
    style: "direct",
    question:
      'You\'re deep in your phone and they keep showing you random reels. Phone down and look, or a polite "haha"?',
    quickReplies: ["Phone down, look", "Polite haha", "Depends what I'm doing"],
    ack: "Good. Turning towards someone in small moments is what actually holds up.",
  },
  {
    id: "a9-6",
    dim: "A9",
    signal: "A9.S6",
    style: "situation",
    late: true,
    question:
      "Huge work deadline, and your partner's having a small crisis about a friend. Pause the work, or ask them to wait?",
    quickReplies: [
      "Pause the work",
      "Ask them to wait",
      "Ten minutes, then work",
    ],
    ack: "That's care under pressure, which is the only kind that counts.",
  },

  /* ---------- 10 · Values, family & the future ---------- */
  {
    id: "a10-1",
    dim: "A10",
    signal: "A10.S1",
    style: "direct",
    question:
      "Let's skip the small talk. Perfect on paper, but they fundamentally disagree with your politics. Workable, or hard pass?",
    quickReplies: ["Workable", "Hard pass", "Depends which issue"],
    ack: "Thank you. I only treat this as a filter where you've told me it's a real line.",
  },
  {
    id: "a10-2",
    dim: "A10",
    signal: "A10.S2",
    style: "hot-take",
    question:
      "Hot take: raising children inside a clear faith or tradition grounds them — or should they work it out themselves?",
    quickReplies: [
      "It grounds them",
      "Let them decide",
      "Traditions, not rules",
    ],
    ack: "Noted. Asking about future children reveals what current beliefs hide.",
  },
  {
    id: "a10-3",
    dim: "A10",
    signal: "A10.S3",
    style: "situation",
    question:
      "You fall for someone wonderful who wants a strictly vegetarian home. Adapting, or is that a dealbreaker?",
    quickReplies: ["I'd adapt", "Dealbreaker", "Veg at home, free outside"],
    ack: "Clear. Kitchen rules are one of the most practical filters I run.",
  },
  {
    id: "a10-4",
    dim: "A10",
    signal: "A10.S4",
    style: "projective",
    question:
      "Parents at a restaurant let their child watch a tablet the whole meal. Lazy parenting, or survival mode, totally fair?",
    quickReplies: [
      "Survival mode, fair",
      "Lazy parenting",
      "Depends on the day",
    ],
    ack: "Useful. Parenting philosophy surfaces surprisingly early in a marriage.",
  },
  {
    id: "a10-5",
    dim: "A10",
    signal: "A10.S5",
    style: "rapid-fire",
    question:
      "Rapid-fire: would you respect a partner more for taking a pay cut to do good work, or a ruthless job that provides?",
    quickReplies: [
      "The pay cut",
      "The job that provides",
      "Neither impresses me",
    ],
    ack: "Noted. That's your value order, which is what marriages are really built on.",
  },
  {
    id: "a10-6",
    dim: "A10",
    signal: "A10.S6",
    style: "situation",
    late: true,
    question:
      "Your partner refuses to attend your best friend's wedding on principle. Defending them, or furious they won't bend?",
    quickReplies: ["Defending them", "Furious", "I'd go alone"],
    ack: "Last cross-check, and a good one: values against loyalty. Thank you for staying with me.",
  },
];

export const followUpTurns: JourneyTurn[] = [
  {
    id: "f-1",
    dim: "A3",
    signal: "A3.S1",
    style: "direct",
    question:
      "Anything you told me earlier that you've changed your mind on since?",
    quickReplies: [
      "No, it still holds",
      "One thing, yes",
      "Ask me again next week",
    ],
    ack: "Good. Even 'still holds' sharpens my confidence.",
  },
  {
    id: "f-2",
    dim: "A9",
    signal: "A9.S5",
    style: "direct",
    question: "Think of a couple you admire. What do they do that you'd want?",
    quickReplies: [
      "They laugh a lot",
      "They handle hard things calmly",
      "They're a team in public",
    ],
    ack: "That's a picture I can match towards.",
  },
  {
    id: "f-3",
    dim: "A4",
    signal: "A4.S1",
    style: "direct",
    question:
      "What's one thing you'd want a partner to just understand about you without being told?",
    quickReplies: [
      "When I need quiet",
      "That work matters to me",
      "That family comes first",
    ],
    ack: "Noted. I'll look for someone who'd get that instinctively.",
  },
  {
    id: "f-4",
    dim: "A7",
    signal: "A7.S4",
    style: "direct",
    question:
      "Where do you want to be living in five years — same city, same country, or somewhere new?",
    quickReplies: ["Same city", "Same country, new city", "Somewhere new"],
    ack: "Clear. I'll keep that in the frame.",
  },
];

export const QUESTIONS_PER_SESSION = 8;

export const sessionBreakLines = [
  "That's a good place to pause. We can keep going, or pick this up tomorrow — either is fine by me.",
  "You've given me a lot. Keep going if you have the energy, otherwise I'll be here tomorrow.",
  "Good stretch. Want to carry on, or shall we leave it here for today?",
];

export const chapterBridges: Record<DimensionId, string> = {
  A1: "Let's start light — what actually catches your eye. No judgement, and no polite answers needed.",
  A2: "Now your actual daily life. Mornings, mess, food, weekends — the unglamorous stuff that decides everything.",
  A3: "Let's talk about how you argue and make up. Not the polished version — the real one.",
  A4: "Now closeness and space. How much of you someone gets, and how fast.",
  A5: "A few on respect and honesty. Short chapter, but I don't compromise on it.",
  A6: "Now affection. Answer as much or as little as feels right.",
  A7: "Let's get practical — money, city, work. The things families ask and couples avoid.",
  A8: "Now who you are day to day: your energy, your patience, how small things land on you.",
  A9: "Let's talk about being with someone — readiness, timing, and what you give back.",
  A10: "Last chapter: values, family and the future. The big ones.",
};

export const totalTurns = signupTurns.length + journeyTurns.length;
export const coreTurns = journeyTurns.filter((t) => !t.late);
export const lateTurns = journeyTurns.filter((t) => t.late);

const lower = (s: string) => (s ? s[0]!.toLowerCase() + s.slice(1) : s);

const spokenTemplates = [
  (reply: string) => `Honestly, ${lower(reply)} — that's usually me.`,
  (reply: string) => `I'd say ${lower(reply)}, most of the time anyway.`,
  (reply: string) => `Probably ${lower(reply)}. I've been like that for years.`,
  (reply: string) => `${reply} — though it depends a bit on the day.`,
];

const genericSpoken = [
  "I've thought about this a fair bit, and I think I'm somewhere in the middle.",
  "Hard to put in one line, but I'd say I lean towards taking my time with it.",
  "I'd rather be honest here — it's something I'm still working out.",
];

export function spokenAnswerFor(turn: JourneyTurn | null, seed = 0): string {
  if (!turn || turn.quickReplies.length === 0) {
    return genericSpoken[Math.abs(seed) % genericSpoken.length]!;
  }
  const reply = turn.quickReplies[Math.abs(seed) % turn.quickReplies.length]!;
  return spokenTemplates[
    Math.abs(seed + turn.id.length) % spokenTemplates.length
  ]!(reply);
}
