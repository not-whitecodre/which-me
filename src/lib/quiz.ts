/** The personality test. No imports, so it can be tested on its own. */
export const TYPES = ["skimmer", "reader", "scout", "checker"] as const;
export type EmployerType = (typeof TYPES)[number];

export const TYPE_INFO: Record<EmployerType, { name: string; line: string }> = {
  skimmer: { name: "The Skimmer", line: "You decide in seconds. You want the point and a number, without scrolling for it." },
  reader: { name: "The Deep Reader", line: "You want the story behind the work: the problem, the trade-offs and what was learned." },
  scout: { name: "The Culture Scout", line: "You hire people, not résumés. Voice and taste tell you who someone really is." },
  checker: { name: "The Code Checker", line: "Words are cheap. You would rather open the repo and see for yourself." },
};

export type Question = { prompt: string; options: { text: string; type: EmployerType }[] };

export const QUESTIONS: Question[] = [
  {
    prompt: "Twenty portfolios are waiting before lunch. What do you do first?",
    options: [
      { text: "Skim them all for the one that jumps out", type: "skimmer" },
      { text: "Pick one and read it properly", type: "reader" },
      { text: "Look for the one with a real personality", type: "scout" },
      { text: "Open the GitHub links first", type: "checker" },
    ],
  },
  {
    prompt: "What makes you think “I would interview this person”?",
    options: [
      { text: "A clear result with a number on it", type: "skimmer" },
      { text: "A hard decision, well explained", type: "reader" },
      { text: "A voice that sounds like a real human", type: "scout" },
      { text: "Clean code and an honest commit history", type: "checker" },
    ],
  },
  {
    prompt: "How long does a portfolio get before you decide?",
    options: [
      { text: "About ten seconds", type: "skimmer" },
      { text: "A couple of minutes, if it is good", type: "reader" },
      { text: "As long as it keeps surprising me", type: "scout" },
      { text: "Until I have found the repo", type: "checker" },
    ],
  },
];

/** The type picked most often. A tie goes to the answer given first. */
export function scoreQuiz(answers: EmployerType[]): EmployerType {
  const counts = new Map<EmployerType, number>();
  for (const a of answers) counts.set(a, (counts.get(a) ?? 0) + 1);
  let best = answers[0] ?? "skimmer";
  for (const a of answers) if ((counts.get(a) ?? 0) > (counts.get(best) ?? 0)) best = a;
  return best;
}

export const isType = (v: unknown): v is EmployerType => typeof v === "string" && (TYPES as readonly string[]).includes(v);
