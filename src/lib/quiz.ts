/** The hiring task. No imports, so it can be tested on its own. */
export const TYPES = ["skimmer", "reader", "scout", "checker"] as const;
export type EmployerType = (typeof TYPES)[number];

export const TYPE_INFO: Record<EmployerType, { name: string; line: string }> = {
  skimmer: { name: "The Skimmer", line: "You look for a fast, visible result: something to click and a number you can trust." },
  reader: { name: "The Deep Reader", line: "You look for judgement: the hard problem, the trade-off, and why they chose what they chose." },
  scout: { name: "The Culture Scout", line: "You look for the person: how they talk, and what the people who worked with them say." },
  checker: { name: "The Code Checker", line: "You look for evidence: the README and the commit history tell you more than any page." },
};

/** The scenario every visitor gets. They pick exactly PICKS of the items. */
export const SCENARIO = "You are hiring a junior full-stack developer for a 3-month remote contract.";
export const PICKS = 3;

export type Item = { id: string; text: string; type: EmployerType };

export const ITEMS: Item[] = [
  { id: "demo", text: "A live demo I can click", type: "skimmer" },
  { id: "number", text: "A result with a real number on it", type: "skimmer" },
  { id: "bug", text: "A write-up of a hard bug they fixed", type: "reader" },
  { id: "why", text: "Why they chose their tools", type: "reader" },
  { id: "voice", text: "A short note in their own voice", type: "scout" },
  { id: "refs", text: "Quotes from people they worked with", type: "scout" },
  { id: "readme", text: "The README of their best project", type: "checker" },
  { id: "commits", text: "Their commit history", type: "checker" },
];

export type Intent = "hiring" | "soon" | "curious";
export const INTENTS: { id: Intent; text: string }[] = [
  { id: "hiring", text: "Yes, I am hiring now" },
  { id: "soon", text: "Maybe in the next few months" },
  { id: "curious", text: "No, I am just curious" },
];

/** The type picked most often. A tie goes to the pick made first. */
export function scoreItems(picked: string[]): EmployerType {
  const types = picked.map((id) => ITEMS.find((i) => i.id === id)?.type).filter((t): t is EmployerType => !!t);
  const counts = new Map<EmployerType, number>();
  for (const t of types) counts.set(t, (counts.get(t) ?? 0) + 1);
  let best = types[0] ?? "skimmer";
  for (const t of types) if ((counts.get(t) ?? 0) > (counts.get(best) ?? 0)) best = t;
  return best;
}

export const isType = (v: unknown): v is EmployerType => typeof v === "string" && (TYPES as readonly string[]).includes(v);
export const isIntent = (v: unknown): v is Intent => INTENTS.some((i) => i.id === v);
