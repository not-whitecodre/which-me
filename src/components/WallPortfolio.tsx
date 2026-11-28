"use client";

import { AnimatePresence, m, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { NOTES, PERSON, PROJECTS, TESTIMONIALS, TIMELINE, type Project } from "@/lib/projects";
import Cover from "./Cover";
import { CountUp } from "./MotionBits";
import Screens from "./Screens";

type Theme = "dark" | "light";
const THEME_KEY = "wm_theme";

/** Sets the pointer position on a tile, so its spotlight follows the cursor (desktop only). */
const spot = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

/** A tile that pops in, one after another, as it scrolls into view. */
function Tile({ children, className = "", i = 0, label }: { children: React.ReactNode; className?: string; i?: number; label?: string }) {
  return (
    <m.section
      aria-label={label}
      className={`w-tile w-spot ${className}`}
      onPointerMove={spot}
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -6% 0px" }}
      transition={{ type: "spring", stiffness: 140, damping: 18, delay: (i % 4) * 0.06 }}
    >
      {children}
    </m.section>
  );
}

/** A button that leans slightly toward the pointer. */
function Magnetic({ href, onClick, children, className }: { href: string; onClick: () => void; children: React.ReactNode; className: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16 });
  const sy = useSpring(y, { stiffness: 220, damping: 16 });
  return (
    <m.a
      href={href}
      onClick={onClick}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.96 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * 0.22);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.3);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className={className}
    >
      {children}
    </m.a>
  );
}

/**
 * Design B, "proof-first": a bento grid. Everything is visible at once: the numbers, the skills with their proof,
 * the people who vouch, and every project at a glance. Scanning is the point. A project opens in a sheet.
 * Dark by default, with a light option.
 */
export default function WallPortfolio({ onOpen, onContact }: { onOpen: (id: string) => void; onContact: () => void }) {
  const [sheet, setSheet] = useState<Project | null>(null);
  const [theme, setTheme] = useState<Theme>("dark");
  const closeRef = useRef<HTMLButtonElement>(null);
  const tone = theme === "dark" ? "neon" : "light";

  // Remember the theme in this browser only. It can be blocked, so it is wrapped and optional.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser storage can only happen after mount
      if (saved === "light" || saved === "dark") setTheme(saved);
    } catch {
      /* storage blocked: stay on dark */
    }
  }, []);
  const flip = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* ignore */
    }
  };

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
    <div className="wall min-h-dvh" data-theme={theme}>
      <div className="mx-auto w-full max-w-7xl px-4 pb-32 pt-5 sm:px-6">
        <header className="flex items-center justify-between gap-3">
          <p className="w-cap">ife.balogun / 2026</p>
          <div className="flex items-center gap-2">
            <p className="w-line hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs sm:inline-flex">
              <span className="w-accbg h-2 w-2 rounded-full" aria-hidden="true" />
              {PERSON.status}
            </p>
            <button
              type="button"
              onClick={flip}
              aria-pressed={theme === "light"}
              aria-label={theme === "dark" ? "Switch to the light theme" : "Switch to the dark theme"}
              className="w-line flex h-11 w-11 items-center justify-center rounded-full border transition-transform duration-200 active:scale-90"
            >
              <m.svg key={theme} viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" initial={{ rotate: -70, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.35 }} aria-hidden="true">
                {theme === "dark" ? (
                  <>
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                  </>
                ) : (
                  <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
                )}
              </m.svg>
            </button>
          </div>
        </header>

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
          <Tile className="col-span-2 flex flex-col justify-between p-6 md:row-span-2 md:p-8 lg:col-span-3" label="Introduction">
            <div>
              <p className="w-cap w-acc">{PERSON.role}</p>
              <h1 className="mt-4 text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
                {PERSON.name.split(" ").map((w, i) => (
                  <m.span key={w} className="block" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.1 + i * 0.12 }}>
                    {w}
                    {i === 1 ? "." : ""}
                  </m.span>
                ))}
              </h1>
              <p className="w-soft mt-5 max-w-sm text-base leading-snug">{PERSON.intro}</p>
            </div>
            <Magnetic href={`mailto:${PERSON.email}`} onClick={onContact} className="w-accbg mt-8 inline-flex min-h-12 w-fit items-center rounded-full px-6 text-base font-bold">
              Hire me &rarr;
            </Magnetic>
          </Tile>

          {PERSON.facts.map((f, i) => (
            <Tile key={f.label} i={i + 1} className={`${i === 2 ? "col-span-2 lg:col-span-1" : "col-span-1"} flex flex-col justify-between p-5`}>
              <p className={`text-5xl font-bold tracking-tight ${i === 1 ? "w-acc" : ""}`}>
                <CountUp value={f.value} />
              </p>
              <p className="w-cap mt-3">{f.label}</p>
            </Tile>
          ))}

          {PROJECTS.map((p, i) => (
            <m.button
              key={p.id}
              type="button"
              onClick={() => openSheet(p)}
              onPointerMove={spot}
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "0px 0px -6% 0px" }}
              whileHover={{ y: -6 }}
              whileTap={{ scale: 0.985 }}
              transition={{ type: "spring", stiffness: 140, damping: 18, delay: (i % 2) * 0.07 }}
              className={`w-tile w-spot group col-span-2 flex flex-col overflow-hidden text-left ${i === 0 ? "lg:col-span-3" : "lg:col-span-2"}`}
            >
              <Cover project={p} tone={tone} className="aspect-[5/2] w-full transition-transform duration-500 group-hover:scale-[1.03]" />
              <span className="flex flex-1 flex-col p-4">
                <span className="flex items-start justify-between gap-3">
                  <span className="text-xl font-bold leading-tight">{p.title}</span>
                  <span className="w-cap">{p.year}</span>
                </span>
                <span className="w-soft mt-1 text-sm">{p.line}</span>
                <span className="mt-4 flex flex-wrap gap-2">
                  {p.stats.map((s) => (
                    <span key={s.label} className="w-chip rounded-lg px-2.5 py-1.5 font-mono text-xs">
                      <b className="w-acc">{s.value}</b> {s.label}
                    </span>
                  ))}
                </span>
              </span>
            </m.button>
          ))}

          <Tile i={1} className="col-span-2 p-5 lg:col-span-2" label="About">
            <h2 className="w-cap">About</h2>
            <p className="mt-3 text-base leading-snug">{PERSON.about[0]}</p>
            <p className="w-soft mt-3 text-sm leading-snug">{PERSON.about[1]}</p>
          </Tile>

          <Tile i={2} className="col-span-2 p-5 lg:col-span-2" label="Skills with proof">
            <h2 className="w-cap">Skills, with proof</h2>
            <ul className="mt-3">
              {PROJECTS.map((p) => (
                <li key={p.id} className="w-line flex items-center justify-between gap-3 border-b py-1 text-sm last:border-0">
                  <span>{p.proves}</span>
                  <button type="button" onClick={() => openSheet(p)} className="w-acc w-line inline-flex min-h-11 items-center rounded-full border px-3 font-mono text-xs transition-colors duration-200 hover:bg-[var(--w-chip)]">
                    {p.title}
                  </button>
                </li>
              ))}
            </ul>
          </Tile>

          <Tile i={3} className="col-span-2 p-5 lg:col-span-2" label="Timeline">
            <h2 className="w-cap">Timeline</h2>
            <ol className="mt-3 space-y-4">
              {TIMELINE.map((t) => (
                <li key={t.title} className="grid grid-cols-[4.5rem_1fr] gap-3 text-sm">
                  <span className="w-acc font-mono text-xs">{t.when}</span>
                  <span>
                    <b className="block font-bold">{t.title}</b>
                    <span className="w-faint block">{t.where}</span>
                    <span className="w-soft block">{t.line}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Tile>

          <Tile i={0} className="col-span-2 p-5 md:col-span-4 lg:col-span-4" label="What people say">
            <h2 className="w-cap">What people say</h2>
            <div className="mt-3 grid gap-5 md:grid-cols-3">
              {TESTIMONIALS.map((t) => (
                <figure key={t.name}>
                  <blockquote className="text-sm leading-snug">&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption className="w-cap mt-2 normal-case">
                    {t.name}, {t.role}
                  </figcaption>
                </figure>
              ))}
            </div>
          </Tile>

          <Tile i={1} className="col-span-2 p-5" label="Notes">
            <h2 className="w-cap">Notes</h2>
            <ul className="mt-3">
              {NOTES.map((n) => (
                <li key={n.title} className="w-line flex items-baseline justify-between gap-3 border-b py-2 text-sm last:border-0">
                  <span>{n.title}</span>
                  <span className="w-faint shrink-0 font-mono text-xs">{n.read}</span>
                </li>
              ))}
            </ul>
          </Tile>

          <Tile i={2} className="col-span-2 overflow-hidden p-5" label="Stack">
            <p className="w-cap">Stack</p>
            <div className="mt-3 overflow-hidden" aria-hidden="true">
              <div className="wm-marquee flex w-max gap-2">
                {[...PERSON.stack, ...PERSON.stack, ...PERSON.stack, ...PERSON.stack].map((s, i) => (
                  <span key={i} className="w-line shrink-0 rounded-full border px-3.5 py-1.5 text-sm">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <ul className="sr-only">
              {PERSON.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </Tile>

          <Magnetic
            href={`mailto:${PERSON.email}`}
            onClick={onContact}
            className="w-accbg col-span-2 flex min-h-32 flex-col justify-between rounded-2xl p-5 md:col-span-4 lg:col-span-2"
          >
            <span className="font-mono text-xs uppercase tracking-wider">Let&apos;s talk</span>
            <span className="break-all text-2xl font-bold leading-tight">{PERSON.email} &rarr;</span>
          </Magnetic>
        </div>

        <p className="w-faint mt-6 text-sm">Demo portfolio: this person, the employers and the projects are fictional.</p>
      </div>

      <AnimatePresence>
        {sheet && (
          <m.div
            key="overlay"
            className="fixed inset-0 z-40 flex items-end justify-center bg-black/70 sm:items-center sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSheet(null)}
          >
            <m.div
              role="dialog"
              aria-modal="true"
              aria-label={sheet.title}
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 60, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              className="wall w-tile max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-b-none sm:rounded-3xl"
              data-theme={theme}
            >
              <Cover project={sheet} tone={tone} className="aspect-[5/2] w-full" />
              <div className="p-5 sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-3xl font-bold leading-tight">{sheet.title}</h2>
                  <button ref={closeRef} type="button" onClick={() => setSheet(null)} aria-label="Close" className="w-line flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-xl">
                    ×
                  </button>
                </div>
                <p className="w-soft mt-1">{sheet.line}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {sheet.stats.map((s) => (
                    <span key={s.label} className="w-chip rounded-lg px-3 py-2 font-mono text-sm">
                      <b className="w-acc">{s.value}</b> {s.label}
                    </span>
                  ))}
                </div>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <dl className="space-y-4 text-sm leading-relaxed">
                    {(
                      [
                        ["Problem", sheet.story.problem],
                        ["What I did", sheet.story.approach],
                        ["Result", sheet.story.outcome],
                      ] as const
                    ).map(([k, v]) => (
                      <div key={k}>
                        <dt className="w-cap w-acc">{k}</dt>
                        <dd className="mt-1">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="w-line rounded-xl border p-4 self-start">
                    <p className="w-cap w-acc">The decision</p>
                    <p className="mt-1 font-bold">{sheet.decision.title}</p>
                    <p className="w-soft mt-1 text-sm">{sheet.decision.text}</p>
                  </div>
                </div>
                <Screens project={sheet} tone={tone} className="mt-6 w-full" />
                <p className="w-faint mt-4 font-mono text-xs">
                  {sheet.role} · {sheet.duration} · {sheet.tags.join(" · ")}
                </p>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
