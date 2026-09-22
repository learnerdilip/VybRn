import { FeedMember } from "../types";

const w1 = require("../../assets/images/feed/feed-w1.jpg");
const w2 = require("../../assets/images/feed/feed-w2.jpg");
const w3 = require("../../assets/images/feed/feed-w3.jpg");
const w4 = require("../../assets/images/feed/feed-w4.jpg");
const w5 = require("../../assets/images/feed/feed-w5.jpg");
const w6 = require("../../assets/images/feed/feed-w6.jpg");

const m1 = require("../../assets/images/feed/feed-m1.jpg");
const m2 = require("../../assets/images/feed/feed-m2.jpg");
const m3 = require("../../assets/images/feed/feed-m3.jpg");
const m4 = require("../../assets/images/feed/feed-m4.jpg");
const m5 = require("../../assets/images/feed/feed-m5.jpg");
const m6 = require("../../assets/images/feed/feed-m6.jpg");

export const feedMembers: FeedMember[] = [
  {
    id: "w1",
    gender: "women",
    name: "Ananya",
    age: 29,
    city: "Bengaluru",
    profession: "Product lead, health-tech",
    photo: w1,
    alt: "Ananya, 29, smiling in a Bengaluru cafe",
    voice: "I say the difficult thing early. It saves everyone a week of guessing.",
    tags: ["Direct communicator", "Close to family", "Wants children"],
    about:
      "Grew up in Chennai, moved for work eight years ago. Sunday mornings are for long runs, Sunday evenings for calling home.",
    looking: "Someone who is ambitious without making it the only thing they talk about.",
  },
  {
    id: "w2",
    gender: "women",
    name: "Ishita",
    age: 31,
    city: "Mumbai",
    profession: "Paediatrician",
    photo: w2,
    alt: "Ishita, 31, standing on a Mumbai street in the evening",
    voice: "I need a few hours to think before I talk about something that hurt.",
    tags: ["Steady pace", "Faith matters", "Joint family"],
    about:
      "Long hospital weeks, quiet weekends. Cooks properly on Sundays and expects company in the kitchen.",
    looking: "Warmth over polish, and someone kind to her parents.",
  },
  {
    id: "w3",
    gender: "women",
    name: "Meher",
    age: 28,
    city: "Pune",
    profession: "Architect",
    photo: w3,
    alt: "Meher, 28, sketching on stone steps in the afternoon sun",
    voice: "I fall in love with cities. I would like someone to keep walking them with.",
    tags: ["Creative", "Independent", "Open about community"],
    about: "Sketchbook in every bag. Runs a small pottery studio on weekends with two friends.",
    looking: "Curiosity, and someone who does not need a plan for every Saturday.",
  },
  {
    id: "w4",
    gender: "women",
    name: "Ritika",
    age: 30,
    city: "Delhi NCR",
    profession: "Investment banking",
    photo: w4,
    alt: "Ritika, 30, laughing on a Delhi rooftop at golden hour",
    voice: "Big family, loud house, and I would not trade it for a quieter one.",
    tags: ["Family first", "Ambitious", "Traditions matter"],
    about: "Weekday intensity, weekend rituals. Every festival at home, no exceptions.",
    looking: "A partner who wants the same noisy version of family life.",
  },
  {
    id: "w5",
    gender: "women",
    name: "Divya",
    age: 27,
    city: "Pune",
    profession: "School teacher",
    photo: w5,
    alt: "Divya, 27, holding a cup of chai in a park",
    voice: "Calm is not boring. It took me a while to learn that.",
    tags: ["Gentle", "Vegetarian", "Wants children"],
    about: "Teaches eight-year-olds, reads two books a month, walks everywhere she can.",
    looking: "Someone patient, who listens before fixing.",
  },
  {
    id: "w6",
    gender: "women",
    name: "Naina",
    age: 32,
    city: "Hyderabad",
    profession: "Founder, D2C brand",
    photo: w6,
    alt: "Naina, 32, in a Hyderabad co-working space",
    voice: "I built something from nothing. I want a partner, not an audience.",
    tags: ["Driven", "Own household", "Travels often"],
    about: "Four years into her business. Flies too much, protects her Sundays fiercely.",
    looking: "Equal footing, and someone who is honest when things are hard.",
  },
  {
    id: "m1",
    gender: "men",
    name: "Arjun",
    age: 31,
    city: "Bengaluru",
    profession: "Engineering director",
    photo: m1,
    alt: "Arjun, 31, laughing with a cup of filter coffee",
    voice: "I would rather have a hard conversation today than a bitter one next year.",
    tags: ["Direct", "Vegetarian", "Ambitious"],
    about:
      "Born in Lucknow, ten years in Bengaluru. Loves running, reads history, protects his Saturday mornings for cooking.",
    looking: "An equal partner who is clear about what she wants from life.",
  },
  {
    id: "m2",
    gender: "men",
    name: "Rohan",
    age: 33,
    city: "Mumbai",
    profession: "Cardiologist",
    photo: m2,
    alt: "Rohan, 33, walking by the sea at Marine Drive",
    voice: "Hospital days are long. Home should be the quietest place in the world.",
    tags: ["Calm pace", "Family oriented", "Nuclear family"],
    about:
      "Finishing his fellowship. Plays squash on Thursdays, visits parents in Pune twice a month without fail.",
    looking: "Kindness, emotional maturity, and someone who understands long work hours.",
  },
  {
    id: "m3",
    gender: "men",
    name: "Kabir",
    age: 29,
    city: "Pune",
    profession: "Product designer",
    photo: m3,
    alt: "Kabir, 29, working on sketches in a cafe",
    voice: "I notice small details — how people treat waiters, how they hold silence.",
    tags: ["Creative", "Thoughtful", "Open community"],
    about:
      "Runs design at a mobility startup. Weekend motorcycle rides into the Western Ghats, loves jazz and filter coffee.",
    looking: "Curiosity, warm laughter, and someone who likes a slow Sunday breakfast.",
  },
  {
    id: "m4",
    gender: "men",
    name: "Vikram",
    age: 32,
    city: "Delhi NCR",
    profession: "Litigation lawyer",
    photo: m4,
    alt: "Vikram, 32, in a quiet bookstore corridor",
    voice: "I argue for a living. At home, I never want to prove a point.",
    tags: ["Driven", "Traditions matter", "Joint family"],
    about:
      "Practices in the High Court. Big Sunday family lunches, collects old fountain pens, never misses morning yoga.",
    looking: "A strong sense of self, warmth with family, and shared cultural values.",
  },
  {
    id: "m5",
    gender: "men",
    name: "Aditya",
    age: 28,
    city: "Pune",
    profession: "Data scientist",
    photo: m5,
    alt: "Aditya, 28, standing on a breezy balcony at sunset",
    voice: "Stability lets you be adventurous everywhere else.",
    tags: ["Analytical", "Vegetarian", "Wants children"],
    about:
      "Works remotely for an AI lab. Avid baker on weekends, learning Hindustani classical vocals, runs 10ks.",
    looking: "Someone grounded, affectionate, and excited about building a shared life.",
  },
  {
    id: "m6",
    gender: "men",
    name: "Nikhil",
    age: 34,
    city: "Hyderabad",
    profession: "Logistics founder",
    photo: m6,
    alt: "Nikhil, 34, smiling warmly outdoors",
    voice: "Good relationships are mostly about showing up when it is inconvenient.",
    tags: ["Founder", "Own household", "Travels often"],
    about:
      "Built a cold-chain fleet over six years. Cooks biryani from scratch for friends, loves road trips across the Deccan.",
    looking: "An independent, funny woman who loves to travel and speaks her mind.",
  },
];
