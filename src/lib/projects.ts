/**
 * DEMO CONTENT. The person and every project below are fictional placeholders, written for this experiment.
 * Both portfolio designs read the same data, so the only thing that differs is the design.
 */
export const PERSON = {
  name: "Ife Balogun",
  role: "Full-stack developer",
  status: "Open to remote roles",
  email: "hello@example.com",
  intro:
    "I build small, sturdy tools for people who do not have time to learn software, and I write down how each one got made.",
  stack: ["TypeScript", "Next.js", "Postgres", "Node", "Tailwind", "Flagsmith"],
};

export type Project = {
  id: string;
  title: string;
  line: string;
  year: string;
  role: string;
  tags: string[];
  stats: { value: string; label: string }[];
  story: { problem: string; approach: string; challenge: string; outcome: string; change: string };
  /** Hue (0-360) used to colour the generated cover art. */
  hue: number;
};

export const PROJECTS: Project[] = [
  {
    id: "queue-less",
    title: "Queue-Less",
    line: "Appointment booking for a campus clinic, so nobody waits in the sun.",
    year: "2026",
    role: "Design, build, launch",
    tags: ["Next.js", "Postgres", "SMS"],
    stats: [
      { value: "-62%", label: "waiting time" },
      { value: "1,200", label: "students" },
    ],
    story: {
      problem: "Students queued for hours at the clinic, and the nurses could not tell who was really urgent.",
      approach: "A booking page that works on a cheap phone, with an SMS reminder and a simple triage question.",
      challenge: "SMS credits ran out in week two, so reminders became opt-in and batched instead of sent per booking.",
      outcome: "Average waiting time fell from 95 to 36 minutes in the first term.",
      change: "I would ship the triage question first, because it mattered more than the reminders.",
    },
    hue: 18,
  },
  {
    id: "stockroom",
    title: "Stockroom",
    line: "Offline-first inventory for market traders on slow networks.",
    year: "2025",
    role: "Full-stack",
    tags: ["PWA", "SQLite", "Sync"],
    stats: [
      { value: "40", label: "traders" },
      { value: "100%", label: "works offline" },
    ],
    story: {
      problem: "Traders kept stock in their heads and notebooks, and lost money when they miscounted.",
      approach: "A phone app that records sales offline and syncs when the network returns.",
      challenge: "Two phones editing the same item at once. I settled on last-write-wins with a visible change log.",
      outcome: "Forty traders used it daily and reported fewer stock-outs.",
      change: "I would test the sync with bad networks from day one, not in week five.",
    },
    hue: 148,
  },
  {
    id: "farmlink",
    title: "FarmLink",
    line: "A price board that connects farmers and buyers over WhatsApp.",
    year: "2025",
    role: "Backend and bot",
    tags: ["Node", "WhatsApp API", "Redis"],
    stats: [
      { value: "3", label: "states" },
      { value: "9 s", label: "price lookup" },
    ],
    story: {
      problem: "Farmers sold below market price because they could not see what buyers paid nearby.",
      approach: "A WhatsApp bot that answers 'tomato price Ilorin?' with the last verified prices.",
      challenge: "Prices were reported in different units, so I normalised everything to price per basket.",
      outcome: "Farmers in three states used it to negotiate, and one co-op asked to take it over.",
      change: "I would let buyers post prices, not only farmers, to keep the board fresh.",
    },
    hue: 78,
  },
  {
    id: "pidgin-pad",
    title: "Pidgin Pad",
    line: "A notes app that explains hard English in simple Pidgin.",
    year: "2026",
    role: "Product and AI",
    tags: ["React", "LLM", "Edge"],
    stats: [
      { value: "4.7", label: "avg. rating" },
      { value: "<2 s", label: "per answer" },
    ],
    story: {
      problem: "Students understood the idea in class but struggled to rewrite it in formal English.",
      approach: "A notebook with one button that rephrases a note both ways.",
      challenge: "The model made up facts when a note was short, so it now refuses to add new information.",
      outcome: "Early testers kept using it for a month.",
      change: "I would measure which notes get rephrased, to learn what students find hard.",
    },
    hue: 268,
  },
  {
    id: "flagged",
    title: "Flagged",
    line: "A tiny feature-flag dashboard for student clubs and hackathon teams.",
    year: "2026",
    role: "Solo build",
    tags: ["Flagsmith", "Next.js", "A/B"],
    stats: [
      { value: "12", label: "clubs" },
      { value: "3 min", label: "setup" },
    ],
    story: {
      problem: "Clubs shipped changes to everyone at once and could not tell what helped.",
      approach: "One screen to switch a feature on for a few people and compare a single metric.",
      challenge: "Explaining statistics to beginners, so the dashboard says 'not enough data yet' plainly.",
      outcome: "Twelve clubs ran at least one experiment during the term.",
      change: "I would add a plain-language summary of every result.",
    },
    hue: 210,
  },
];
