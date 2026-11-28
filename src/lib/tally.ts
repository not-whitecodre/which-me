import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";
import { TYPES, type EmployerType } from "./quiz.ts";

/**
 * A small public tally for the demo: how many people saw each design, opened a project, shortlisted and so on.
 * It is NOT the experiment record: Flagsmith is. It only exists so visitors (and the demo video) can see how others chose.
 *
 * Privacy: counts are kept in HyperLogLog sets, which store only a count, never the ids that were added. Any group with
 * fewer than MIN_GROUP people is hidden. No names, emails or cookies ever reach this store.
 */
export const DESIGNS = ["story", "wall"] as const;
export type TallyDesign = (typeof DESIGNS)[number];
export const TALLY_EVENTS = ["seen", "project_opened", "contact_clicked", "shortlisted", "passed"] as const;
export type TallyEvent = (typeof TALLY_EVENTS)[number];
export const MIN_GROUP = 5;

export type Store = {
  add(key: string, id: string): Promise<void>;
  count(keys: string[]): Promise<number[]>;
};

const key = (design: string, group: string, event: string) => `wm:${design}:${group}:${event}`;
const hash = (id: string) => createHash("sha256").update(id).digest("hex").slice(0, 24);

type G = typeof globalThis & { __tally?: Store | null };
const g = globalThis as G;

/** Upstash (via the Vercel integration), or an in-memory stand-in on a developer's machine, or nothing. */
function getStore(): Store | null {
  if (g.__tally !== undefined) return g.__tally;
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (url && token) {
    const redis = new Redis({ url, token });
    g.__tally = {
      async add(k, id) {
        await redis.pfadd(k, id);
      },
      async count(keys) {
        const p = redis.pipeline();
        for (const k of keys) p.pfcount(k);
        return (await p.exec<number[]>()).map(Number);
      },
    };
  } else if (process.env.NODE_ENV !== "production") {
    const sets = new Map<string, Set<string>>();
    g.__tally = {
      async add(k, id) {
        (sets.get(k) ?? sets.set(k, new Set()).get(k)!).add(id);
      },
      async count(keys) {
        return keys.map((k) => sets.get(k)?.size ?? 0);
      },
    };
  } else {
    g.__tally = null;
  }
  return g.__tally;
}

/** Never throws: the tally must never break the experiment. */
export async function recordTally(design: TallyDesign, type: EmployerType, event: TallyEvent, visitorId: string): Promise<void> {
  const store = getStore();
  if (!store) return;
  try {
    const id = hash(visitorId);
    await Promise.all([store.add(key(design, "all", event), id), store.add(key(design, type, event), id)]);
  } catch (e) {
    console.error("[tally] write failed:", e instanceof Error ? e.message : e);
  }
}

export type Group = Partial<Record<TallyEvent, number>> | null;
export type Summary = {
  configured: boolean;
  min: number;
  designs: Record<TallyDesign, { all: Group; types: Record<EmployerType, Group> }>;
};

/** Hides any group that is too small to be safe to show. Pure, so it can be tested. */
export function mask(counts: Record<TallyEvent, number>): Group {
  return counts.seen < MIN_GROUP ? null : counts;
}

export async function readTally(): Promise<Summary> {
  const empty = (): Summary["designs"][TallyDesign] => ({
    all: null,
    types: Object.fromEntries(TYPES.map((t) => [t, null])) as Record<EmployerType, Group>,
  });
  const summary: Summary = { configured: false, min: MIN_GROUP, designs: { story: empty(), wall: empty() } };
  const store = getStore();
  if (!store) return summary;
  try {
    const groups = ["all", ...TYPES];
    const keys = DESIGNS.flatMap((d) => groups.flatMap((gr) => TALLY_EVENTS.map((e) => key(d, gr, e))));
    const counts = await store.count(keys);
    let i = 0;
    for (const d of DESIGNS) {
      for (const gr of groups) {
        const c = Object.fromEntries(TALLY_EVENTS.map((e) => [e, counts[i++] ?? 0])) as Record<TallyEvent, number>;
        if (gr === "all") summary.designs[d].all = mask(c);
        else summary.designs[d].types[gr as EmployerType] = mask(c);
      }
    }
    summary.configured = true;
  } catch (e) {
    console.error("[tally] read failed:", e instanceof Error ? e.message : e);
  }
  return summary;
}
