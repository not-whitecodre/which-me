"use client";

import { useEffect, useRef, useState } from "react";
import { NOTES, PERSON, PROJECTS, TESTIMONIALS, TIMELINE, type Project } from "@/lib/projects";
import Cover from "./Cover";
import Screens from "./Screens";

const tile = "rounded-2xl border border-white/10 bg-[#14141a]";
const cap = "font-mono text-xs uppercase tracking-wider text-white/60";

/**
 * Design B, "proof-first": a bento grid. Everything is visible at once: the numbers, the skills with their proof,
 * the people who vouch, and every project at a glance. Scanning is the point. A project opens in a sheet.
 */
export default function WallPortfolio({ onOpen, onContact }: { onOpen: (id: string) => void; onContact: () => void }) {
  const [sheet, setSheet] = useState<Project | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openSheet = (p: Project) => {
    onOpen(p.id);
    setSheet(p);
  };

  useEffect(() => {
    if (!sheet) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  return (
    <div className="wall min-h-dvh">
      <div className="mx-auto w-full max-w-5xl px-4 pb-32 pt-5">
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

          {PERSON.facts.slice(0, 2).map((f, i) => (
            <div key={f.label} className={`${tile} flex flex-col justify-between p-5`}>
              <p className={`text-5xl font-bold tracking-tight ${i === 1 ? "text-[#c8ff3d]" : ""}`}>{f.value}</p>
              <p className={cap}>{f.label}</p>
            </div>
          ))}

          {PROJECTS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => openSheet(p)}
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

          <section className={`${tile} col-span-2 p-5`} aria-labelledby="about-t">
            <h2 id="about-t" className={cap}>
              About
            </h2>
            <p className="mt-3 text-base leading-snug text-white/85">{PERSON.about[0]}</p>
            <p className="mt-3 text-sm leading-snug text-white/60">{PERSON.about[1]}</p>
          </section>

          <section className={`${tile} col-span-2 p-5`} aria-labelledby="skills-t">
            <h2 id="skills-t" className={cap}>
              Skills, with proof
            </h2>
            <ul className="mt-3 space-y-1">
              {PROJECTS.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 border-b border-white/[0.06] py-1.5 text-sm last:border-0">
                  <span>{p.proves}</span>
                  <button type="button" onClick={() => openSheet(p)} className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-3 font-mono text-xs text-[#c8ff3d]">
                    {p.title}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className={`${tile} col-span-2 p-5`} aria-labelledby="path-t">
            <h2 id="path-t" className={cap}>
              Timeline
            </h2>
            <ol className="mt-3 space-y-4">
              {TIMELINE.map((t) => (
                <li key={t.title} className="grid grid-cols-[4.5rem_1fr] gap-3 text-sm">
                  <span className="font-mono text-xs text-[#c8ff3d]">{t.when}</span>
                  <span>
                    <b className="block font-bold">{t.title}</b>
                    <span className="block text-white/50">{t.where}</span>
                    <span className="block text-white/75">{t.line}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className={`${tile} col-span-2 p-5`} aria-labelledby="words-t">
            <h2 id="words-t" className={cap}>
              What people say
            </h2>
            <div className="mt-3 space-y-4">
              {TESTIMONIALS.map((t) => (
                <figure key={t.name}>
                  <blockquote className="text-sm leading-snug text-white/85">&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption className="mt-1 font-mono text-xs text-white/50">
                    {t.name}, {t.role}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>

          <section className={`${tile} col-span-2 p-5`} aria-labelledby="notes-t">
            <h2 id="notes-t" className={cap}>
              Notes
            </h2>
            <ul className="mt-3">
              {NOTES.map((n) => (
                <li key={n.title} className="flex items-baseline justify-between gap-3 border-b border-white/[0.06] py-2 text-sm last:border-0">
                  <span>{n.title}</span>
                  <span className="shrink-0 font-mono text-xs text-white/50">{n.read}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className={`${tile} col-span-2 p-5`} aria-label="Stack">
            <p className={cap}>Stack</p>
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
            <span className="break-all text-2xl font-bold leading-tight">{PERSON.email} &rarr;</span>
          </a>
        </div>

        <p className="mt-6 text-sm text-white/50">Demo portfolio: this person, the employers and the projects are fictional.</p>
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
                    ["What I did", sheet.story.approach],
                    ["Result", sheet.story.outcome],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-mono text-xs uppercase tracking-wider text-[#c8ff3d]">{k}</dt>
                    <dd className="mt-1 text-white/85">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 rounded-xl border border-[#c8ff3d]/40 p-4">
                <p className="font-mono text-xs uppercase tracking-wider text-[#c8ff3d]">The decision</p>
                <p className="mt-1 font-bold">{sheet.decision.title}</p>
                <p className="mt-1 text-sm text-white/75">{sheet.decision.text}</p>
              </div>
              <Screens project={sheet} tone="neon" className="mt-5 w-full" />
              <p className="mt-4 font-mono text-xs text-white/50">
                {sheet.role} · {sheet.duration} · {sheet.tags.join(" · ")}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
