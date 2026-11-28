"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TYPE_INFO, TYPES } from "@/lib/quiz";
import type { Group, Summary, TallyDesign } from "@/lib/tally";

const NAMES: Record<TallyDesign, { name: string; blurb: string }> = {
  story: { name: "Story-first", blurb: "Editorial layout. Read your way down." },
  wall: { name: "Proof-first", blurb: "Bento grid. Everything at a glance." },
};
const ROWS = [
  ["project_opened", "Opened a project"],
  ["contact_clicked", "Clicked contact"],
  ["shortlisted", "Shortlisted"],
  ["passed", "Passed"],
] as const;

const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

function Bars({ g }: { g: NonNullable<Group> }) {
  const seen = g.seen ?? 0;
  return (
    <ul className="mt-4 space-y-3">
      {ROWS.map(([k, label]) => {
        const n = g[k] ?? 0;
        return (
          <li key={k}>
            <div className="flex items-baseline justify-between text-sm">
              <span>{label}</span>
              <span className="font-mono">
                {pct(n, seen)}% <span className="text-shell-soft">({n} of {seen})</span>
              </span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-shell-ink/10" role="presentation">
              <div className="h-full rounded-full bg-pop transition-[width] duration-700" style={{ width: `${pct(n, seen)}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function ResultsView() {
  const [data, setData] = useState<Summary | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    const load = () =>
      fetch("/api/results", { cache: "no-store" })
        .then((r) => r.json() as Promise<Summary>)
        .then((d) => live && (setData(d), setFailed(false)))
        .catch(() => live && setFailed(true));
    void load();
    const t = setInterval(load, 20000);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, []);

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-shell-soft">Which Me? · live tally</p>
      <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">How people chose</h1>
      <p className="mt-4 max-w-xl text-lg leading-snug text-shell-soft">
        Each visitor saw one design, picked at random by a Flagsmith flag. Here is what they did next. It updates every few seconds.
      </p>
      <p className="mt-3 max-w-xl text-sm text-shell-soft">
        This is a live tally for curiosity. The experiment&apos;s official result lives in Flagsmith. Only totals are kept: no names, no ids, and
        any group smaller than {data?.min ?? 5} people is hidden.
      </p>

      {failed && !data && <p className="mt-8">Could not load the tally. Try again in a moment.</p>}
      {data && !data.configured && <p className="mt-8">The tally is not connected yet.</p>}

      {data?.configured && (
        <>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {(Object.keys(NAMES) as TallyDesign[]).map((d) => {
              const g = data.designs[d].all;
              return (
                <section key={d} className="rounded-2xl border-2 border-shell-ink bg-card p-5 shadow-[3px_3px_0_0_#14130f]" aria-label={NAMES[d].name}>
                  <h2 className="text-2xl font-bold">{NAMES[d].name}</h2>
                  <p className="text-sm text-shell-soft">{NAMES[d].blurb}</p>
                  {g ? (
                    <>
                      <p className="mt-4 text-5xl font-bold tracking-tight">{g.seen}</p>
                      <p className="font-mono text-xs uppercase tracking-wider text-shell-soft">people saw it</p>
                      <Bars g={g} />
                    </>
                  ) : (
                    <p className="mt-6 text-shell-soft">Fewer than {data.min} people so far. Check back soon.</p>
                  )}
                </section>
              );
            })}
          </div>

          <h2 className="mt-12 text-2xl font-bold">Shortlist rate, by kind of hiring manager</h2>
          <p className="mt-1 text-sm text-shell-soft">Share of each type who shortlisted the developer. Small numbers jump around, so read these with care.</p>
          <div className="mt-4 overflow-x-auto rounded-2xl border-2 border-shell-ink bg-card">
            <table className="w-full min-w-[30rem] text-left text-sm">
              <thead>
                <tr className="border-b-2 border-shell-ink">
                  <th scope="col" className="p-3">Type</th>
                  {(Object.keys(NAMES) as TallyDesign[]).map((d) => (
                    <th key={d} scope="col" className="p-3">{NAMES[d].name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TYPES.map((t) => (
                  <tr key={t} className="border-b border-shell-ink/15 last:border-0">
                    <th scope="row" className="p-3 font-medium">{TYPE_INFO[t].name}</th>
                    {(Object.keys(NAMES) as TallyDesign[]).map((d) => {
                      const g = data.designs[d].types[t];
                      return (
                        <td key={d} className="p-3 font-mono">
                          {g ? (
                            <>
                              {pct(g.shortlisted ?? 0, g.seen ?? 0)}% <span className="text-shell-soft">of {g.seen}</span>
                            </>
                          ) : (
                            <span className="text-shell-soft">fewer than {data.min}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Link href="/" className="mt-10 inline-flex min-h-12 items-center rounded-xl border-2 border-shell-ink bg-pop px-6 font-bold">
        Take the test
      </Link>
    </main>
  );
}
