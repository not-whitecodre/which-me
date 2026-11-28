/**
 * DEMO CONTENT. The person, the employers, the quotes and every project below are fictional placeholders,
 * written for this experiment. Both portfolio designs read exactly the same data, so the only thing that
 * differs between them is the design.
 */
export const PERSON = {
  name: "Ife Balogun",
  role: "Full-stack developer",
  status: "Open to remote roles",
  email: "hello@example.com",
  intro:
    "I build small, sturdy tools for people who do not have time to learn software, and I write down how each one got made.",
  about: [
    "I started by fixing the spreadsheet my hostel used to ration generator fuel. It broke every Friday, so I rebuilt it as a phone page. That is still how I work: find the thing that breaks every week, and make it stop.",
    "I like unglamorous problems, slow networks and honest numbers. I would rather ship something small that people use than something big that people admire.",
  ],
  stack: ["TypeScript", "Next.js", "Node", "Postgres", "Tailwind", "Flagsmith"],
  facts: [
    { value: "5", label: "projects shipped" },
    { value: "2.4k", label: "people use them" },
    { value: "3", label: "years building" },
  ],
};

export const TIMELINE = [
  { when: "2026", title: "Independent builder", where: "Remote", line: "Shipped Queue-Less and Flagged, and kept both running through exams." },
  { when: "2025", title: "Frontend intern, four months", where: "A Lagos fintech (demo)", line: "Rebuilt the onboarding form. Drop-off fell by a fifth." },
  { when: "2023 to now", title: "B.Sc. Information Technology", where: "State university (demo)", line: "Third year. Teaching assistant for the web development course." },
];

export const TESTIMONIALS = [
  { quote: "Ife wrote down every trade-off. I could hand the project to someone else the next day.", name: "Dr. A. Okoye", role: "Project supervisor (demo)" },
  { quote: "The first developer I have worked with who asked how the nurses actually use the system.", name: "N. Bello", role: "Clinic coordinator (demo)" },
  { quote: "Shipped on the day he said he would. Every time.", name: "T. Adeyemi", role: "Co-founder, Stockroom pilot (demo)" },
];

export const NOTES = [
  { title: "Why last-write-wins was enough for Stockroom", read: "4 min" },
  { title: "The SMS credits ran out in week two", read: "3 min" },
  { title: "Writing 'not enough data yet' on a dashboard", read: "5 min" },
];

export type Project = {
  id: string;
  title: string;
  line: string;
  year: string;
  duration: string;
  role: string;
  tags: string[];
  stats: { value: string; label: string }[];
  story: { problem: string; approach: string; challenge: string; outcome: string; change: string };
  /** The one decision worth explaining. */
  decision: { title: string; text: string };
  /** Which skill this project is the proof of. */
  proves: string;
  /** Hue (0-360) used to colour the generated cover art. */
  hue: number;
};

export const PROJECTS: Project[] = [
  {
    id: "queue-less",
    title: "Queue-Less",
    line: "Appointment booking for a campus clinic, so nobody waits in the sun.",
    year: "2026",
    duration: "10 weeks",
    role: "Design, build, launch",
    tags: ["Next.js", "Postgres", "SMS"],
    stats: [
      { value: "-62%", label: "waiting time" },
      { value: "1,200", label: "students" },
      { value: "4.6", label: "avg. rating" },
    ],
    story: {
      problem: "Students queued for hours at the clinic, and the nurses could not tell who was really urgent.",
      approach: "A booking page that works on a cheap phone, with an SMS reminder and a simple triage question.",
      challenge: "SMS credits ran out in week two, so reminders became opt-in and batched instead of sent per booking.",
      outcome: "Average waiting time fell from 95 to 36 minutes in the first term.",
      change: "I would ship the triage question first, because it mattered more than the reminders.",
    },
    decision: {
      title: "Triage before the calendar",
      text: "I put a three-option urgency question before the time picker. It added one tap, and it let nurses stop guessing who to see first.",
    },
    proves: "TypeScript & Next.js",
    hue: 18,
  },
  {
    id: "stockroom",
    title: "Stockroom",
    line: "Offline-first inventory for market traders on slow networks.",
    year: "2025",
    duration: "8 weeks",
    role: "Full-stack",
    tags: ["PWA", "SQLite", "Sync"],
    stats: [
      { value: "40", label: "traders" },
      { value: "100%", label: "works offline" },
      { value: "-3", label: "stock-outs a week" },
    ],
    story: {
      problem: "Traders kept stock in their heads and notebooks, and lost money when they miscounted.",
      approach: "A phone app that records sales offline and syncs when the network returns.",
      challenge: "Two phones editing the same item at once. I settled on last-write-wins with a visible change log.",
      outcome: "Forty traders used it daily and reported fewer stock-outs.",
      change: "I would test the sync with bad networks from day one, not in week five.",
    },
    decision: {
      title: "Last-write-wins, with a visible log",
      text: "Proper conflict resolution would have taken three weeks. A simple rule plus a change log everyone could read solved 95% of real cases.",
    },
    proves: "Offline-first design",
    hue: 148,
  },
  {
    id: "farmlink",
    title: "FarmLink",
    line: "A price board that connects farmers and buyers over WhatsApp.",
    year: "2025",
    duration: "6 weeks",
    role: "Backend and bot",
    tags: ["Node", "WhatsApp API", "Redis"],
    stats: [
      { value: "3", label: "states" },
      { value: "9 s", label: "price lookup" },
      { value: "310", label: "farmers" },
    ],
    story: {
      problem: "Farmers sold below market price because they could not see what buyers paid nearby.",
      approach: "A WhatsApp bot that answers 'tomato price Ilorin?' with the last verified prices.",
      challenge: "Prices were reported in different units, so I normalised everything to price per basket.",
      outcome: "Farmers in three states used it to negotiate, and one co-op asked to take it over.",
      change: "I would let buyers post prices, not only farmers, to keep the board fresh.",
    },
    decision: {
      title: "WhatsApp, not an app",
      text: "Nobody wanted to install anything. A chat they already had open meant zero onboarding, and the data cost was lower too.",
    },
    proves: "Backend and integrations",
    hue: 78,
  },
  {
    id: "pidgin-pad",
    title: "Pidgin Pad",
    line: "A notes app that explains hard English in simple Pidgin.",
    year: "2026",
    duration: "4 weeks",
    role: "Product and AI",
    tags: ["React", "LLM", "Edge"],
    stats: [
      { value: "4.7", label: "avg. rating" },
      { value: "<2 s", label: "per answer" },
      { value: "68%", label: "return in a week" },
    ],
    story: {
      problem: "Students understood the idea in class but struggled to rewrite it in formal English.",
      approach: "A notebook with one button that rephrases a note both ways.",
      challenge: "The model made up facts when a note was short, so it now refuses to add new information.",
      outcome: "Early testers kept using it for a month.",
      change: "I would measure which notes get rephrased, to learn what students find hard.",
    },
    decision: {
      title: "The model may rephrase, never add",
      text: "Short notes made the model invent facts. I changed the rule to rephrase only, and added a check that rejects any answer with new numbers.",
    },
    proves: "Working with AI safely",
    hue: 268,
  },
  {
    id: "flagged",
    title: "Flagged",
    line: "A tiny feature-flag dashboard for student clubs and hackathon teams.",
    year: "2026",
    duration: "3 weeks",
    role: "Solo build",
    tags: ["Flagsmith", "Next.js", "A/B"],
    stats: [
      { value: "12", label: "clubs" },
      { value: "3 min", label: "setup" },
      { value: "31", label: "experiments run" },
    ],
    story: {
      problem: "Clubs shipped changes to everyone at once and could not tell what helped.",
      approach: "One screen to switch a feature on for a few people and compare a single metric.",
      challenge: "Explaining statistics to beginners, so the dashboard says 'not enough data yet' plainly.",
      outcome: "Twelve clubs ran at least one experiment during the term.",
      change: "I would add a plain-language summary of every result.",
    },
    decision: {
      title: "Say 'not enough data yet'",
      text: "Early numbers looked like wins and teams stopped too soon. The dashboard now refuses to name a winner until the range excludes zero.",
    },
    proves: "Experimentation and feature flags",
    hue: 210,
  },
];
