"use client";

import { useEffect, useRef, useState } from "react";
import { PERSON, PROJECTS, type Project } from "@/lib/projects";
import Cover from "./Cover";

const tile = "rounded-2xl border border-white/10 bg-[#14141a]";

/**
 * Design B, "proof-first": a bento grid. Everything is visible at once: numbers, stack and every project at a glance.
 * Scanning is the point. A project opens in a sheet.
 */
export default function WallPortfolio({ onOpen, onContact }: { onOpen: (id: string) => void; onContact: () => void }) {
  const [sheet, setSheet] = useState<Project | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!sheet) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  return (
    <div className="wall min-h-dvh">
      <div className="mx-auto w-full max-w-5xl px-4 pb-28 pt-5">
        <header className="flex items-center justify-between gap-3">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/60">ife.balogun / 2026</p>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-xs">
            <span className="h-2 w-2 rounded-full bg-[#c8ff3d]" aria-hidden="true" />
            {PERSON.status}
          </p>
        </header>

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          <section className={`${tile} col-span-2 flex flex-col justify-between p-6 md:row-span-2 md:p-8`} aria-labelledby="hero">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#c8ff3d]">{PERSON.role}</p>
              <h1 id="hero" className="mt-4 text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl">
                {PERSON.name}.
              </h1>
              <p className="mt-5 max-w-sm text-base leading-snug text-white/70">{PERSON.intro}</p>
            </div>
            <a
              href={`mailto:${PERSON.email}`}
              onClick={onContact}
              className="mt-8 inline-flex min-h-12 w-fit items-center rounded-full bg-[#c8ff3d] px-6 text-base font-bold text-[#0b0b0f] transition active:scale-[0.97]"
            >
              Hire me &rarr;
            </a>
          </section>

          <div className={`${tile} flex flex-col justify-between p-5`}>
            <p className="text-5xl font-bold tracking-tight">{PROJECTS.length}</p>
            <p className="font-mono text-xs uppercase tracking-wider text-white/60">projects shipped</p>
          </div>
          <div className={`${tile} flex flex-col justify-between p-5`}>
            <p className="text-5xl font-bold tracking-tight text-[#c8ff3d]">2.4k</p>
            <p className="font-mono text-xs uppercase tracking-wider text-white/60">people use them</p>
          </div>

          {PROJECTS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                onOpen(p.id);
                setSheet(p);
              }}
              className={`${tile} group col-span-2 flex flex-col overflow-hidden text-left transition duration-200 hover:-translate-y-1 hover:border-[#c8ff3d]/60 active:scale-[0.99]`}
            >
              <Cover project={p} tone="neon" className="aspect-[5/2] w-full" />
              <span className="flex flex-1 flex-col p-4">
                <span className="flex items-start justify-between gap-3">
                  <span className="text-xl font-bold leading-tight">{p.title}</span>
                  <span className="font-mono text-xs text-white/50">{p.year}</span>
                </span>
                <span className="mt-1 text-sm text-white/70">{p.line}</span>
                <span className="mt-4 flex flex-wrap gap-2">
                  {p.stats.map((s) => (
                    <span key={s.label} className="rounded-lg bg-white/[0.06] px-2.5 py-1.5 font-mono text-xs">
                      <b className="text-[#c8ff3d]">{s.value}</b> {s.label}
                    </span>
                  ))}
                </span>
              </span>
            </button>
          ))}

          <section className={`${tile} col-span-2 p-5`} aria-label="Stack">
            <p className="font-mono text-xs uppercase tracking-wider text-white/60">Stack</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {PERSON.stack.map((s) => (
                <li key={s} className="rounded-full border border-white/15 px-3 py-1.5 text-sm">
                  {s}
                </li>
              ))}
            </ul>
          </section>

          <a
            href={`mailto:${PERSON.email}`}
            onClick={onContact}
            className="col-span-2 flex min-h-32 flex-col justify-between rounded-2xl bg-[#c8ff3d] p-5 text-[#0b0b0f] transition active:scale-[0.99]"
          >
            <span className="font-mono text-xs uppercase tracking-wider">Let&apos;s talk</span>
            <span className="text-2xl font-bold leading-tight">{PERSON.email} &rarr;</span>
          </a>
        </div>

        <p className="mt-6 text-sm text-white/50">Demo portfolio: this person and these projects are fictional.</p>
      </div>

      {sheet && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/70 sm:items-center sm:p-6" onClick={() => setSheet(null)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={sheet.title}
            onClick={(e) => e.stopPropagation()}
            className="wm-sheet max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-white/10 bg-[#14141a] sm:rounded-3xl"
          >
            <Cover project={sheet} tone="neon" className="aspect-[5/2] w-full" />
            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-3xl font-bold leading-tight">{sheet.title}</h2>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setSheet(null)}
                  aria-label="Close"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 text-xl"
                >
                  ×
                </button>
              </div>
              <p className="mt-1 text-white/70">{sheet.line}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {sheet.stats.map((s) => (
                  <span key={s.label} className="rounded-lg bg-white/[0.06] px-3 py-2 font-mono text-sm">
                    <b className="text-[#c8ff3d]">{s.value}</b> {s.label}
                  </span>
                ))}
              </div>
              <dl className="mt-5 space-y-4 text-sm leading-relaxed">
                {(
                  [
                    ["Problem", sheet.story.problem],
                    ["Result", sheet.story.outcome],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-mono text-xs uppercase tracking-wider text-[#c8ff3d]">{k}</dt>
                    <dd className="mt-1 text-white/85">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 font-mono text-xs text-white/50">
                {sheet.role} · {sheet.tags.join(" · ")}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
