"use client";

import { AnimatePresence, m, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { NOTES, PERSON, PROJECTS, TESTIMONIALS, TIMELINE } from "@/lib/projects";
import Cover from "./Cover";
import { CountUp, Rise } from "./MotionBits";
import Screens from "./Screens";

const label = "text-sm uppercase tracking-[0.18em] text-[#5b5143]";
const link =
  "inline-flex min-h-11 items-center bg-[linear-gradient(currentColor,currentColor)] bg-[length:0_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-300 hover:bg-[length:100%_1px] focus-visible:bg-[length:100%_1px]";

/** The cover drifts a little as it scrolls past, so the page feels alive without moving the text. */
function Parallax({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  return (
    <div ref={ref} className="overflow-hidden rounded-sm">
      <m.div style={{ y, scale: 1.14 }}>{children}</m.div>
    </div>
  );
}

/**
 * Design A, "story-first": an editorial layout. A sticky column on the left says who I am; on the right you read
 * your way down: how I work, each project told as a case study, the people who vouch for me.
 * Reading is the point. A project opens in place.
 */
export default function StoryPortfolio({ onOpen, onContact }: { onOpen: (id: string) => void; onContact: () => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

  const toggle = (id: string) => {
    if (openId !== id) onOpen(id);
    setOpenId(openId === id ? null : id);
  };
  const jumpTo = (id: string) => {
    if (openId !== id) onOpen(id);
    setOpenId(id);
    setTimeout(() => document.getElementById(`work-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
  };
  const words = PERSON.intro.split(" ");

  return (
    <div className="story min-h-dvh">
      <m.div style={{ scaleX: bar }} className="fixed inset-x-0 top-0 z-40 h-[3px] origin-left bg-[#8a3b12]" aria-hidden="true" />
      <div className="mx-auto w-full max-w-6xl px-5 pb-36 pt-6 sm:px-8 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16 lg:pt-10">
        <aside className="lg:sticky lg:top-10 lg:self-start">
          <m.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="serif text-xl font-semibold italic">
            {PERSON.name}
          </m.p>
          <p className="mt-1 text-sm text-[#8a3b12]">{PERSON.role}</p>
          <p className="mt-1 hidden text-sm text-[#5b5143] lg:block">{PERSON.status}</p>
          <nav aria-label="Sections" className="-ml-2 mt-3 flex flex-wrap text-sm lg:ml-0 lg:mt-8 lg:flex-col">
            {[
              ["About", "#about"],
              ["Work", "#work"],
              ["Path", "#path"],
              ["Kind words", "#words"],
              ["Hello", "#hello"],
            ].map(([t, h]) => (
              <a key={h} href={h} className={`${link} px-2 lg:px-0`}>
                {t}
              </a>
            ))}
          </nav>
        </aside>

        <div className="min-w-0">
          <section className="pb-14 pt-10 sm:pt-16 lg:pt-4" aria-labelledby="intro">
            <h1 id="intro" className="serif text-[2.1rem] font-normal leading-[1.12] sm:text-5xl lg:text-[3.6rem] lg:leading-[1.06]">
              {words.map((w, i) => (
                <span key={i} className="inline-block overflow-hidden align-bottom">
                  <m.span
                    className="inline-block"
                    initial={{ y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.7, delay: 0.1 + i * 0.045, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {w}&nbsp;
                  </m.span>
                </span>
              ))}
            </h1>
          </section>

          <section id="about" className="scroll-mt-8 border-t border-[#1f1a14]/25 py-12" aria-labelledby="about-title">
            <Rise>
              <h2 id="about-title" className={label}>
                About
              </h2>
              <div className="mt-5 grid gap-8 md:grid-cols-[1.4fr_1fr]">
                <div>
                  {PERSON.about.map((p) => (
                    <p key={p} className="serif mb-5 text-xl leading-relaxed text-[#2e271e] sm:text-[1.4rem]">
                      {p}
                    </p>
                  ))}
                </div>
                <dl className="grid grid-cols-3 gap-4 self-start md:grid-cols-1">
                  {PERSON.facts.map((f) => (
                    <div key={f.label}>
                      <dt className="serif text-5xl text-[#8a3b12]">
                        <CountUp value={f.value} />
                      </dt>
                      <dd className="mt-1 text-sm text-[#5b5143]">{f.label}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Rise>
          </section>

          <section id="work" className="scroll-mt-8" aria-labelledby="work-title">
            <h2 id="work-title" className={`${label} border-y border-[#1f1a14]/25 py-3`}>
              Work, told as stories
            </h2>
            <ol>
              {PROJECTS.map((p, i) => {
                const open = openId === p.id;
                return (
                  <li key={p.id} id={`work-${p.id}`} className="scroll-mt-6 border-b border-[#1f1a14]/25">
                    <Rise y={14}>
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={`story-${p.id}`}
                        onClick={() => toggle(p.id)}
                        className="group flex w-full items-start gap-4 py-7 text-left"
                      >
                        <span className="mt-2 w-8 shrink-0 font-mono text-sm text-[#8a3b12]">{String(i + 1).padStart(2, "0")}</span>
                        <span className="flex-1">
                          <span className="serif block text-[1.7rem] leading-tight transition-transform duration-300 group-hover:translate-x-1 sm:text-4xl">
                            {p.title}
                          </span>
                          <span className="mt-1 block max-w-xl text-base text-[#4a4034]">{p.line}</span>
                          <span className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-[#8a3b12]">
                            {open ? "Close the story −" : `Read the story · ${p.duration} +`}
                          </span>
                        </span>
                      </button>
                    </Rise>
                    <AnimatePresence initial={false}>
                      {open && (
                        <m.div
                          id={`story-${p.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pb-12 sm:pl-12">
                            <Parallax>
                              <Cover project={p} tone="paper" className="aspect-[5/2] w-full" />
                            </Parallax>
                            <dl className="mt-5 grid grid-cols-3 gap-3 border-y border-[#1f1a14]/20 py-4">
                              {p.stats.map((s) => (
                                <div key={s.label}>
                                  <dt className="serif text-3xl text-[#8a3b12]">{s.value}</dt>
                                  <dd className="text-xs text-[#5b5143]">{s.label}</dd>
                                </div>
                              ))}
                            </dl>
                            <div className="mt-8 grid gap-10 md:grid-cols-2">
                              <div>
                                <dl className="space-y-5">
                                  {(
                                    [
                                      ["The problem", p.story.problem],
                                      ["What I did", p.story.approach],
                                      ["What was hard", p.story.challenge],
                                    ] as const
                                  ).map(([k, v]) => (
                                    <div key={k}>
                                      <dt className="serif text-lg font-semibold italic">{k}</dt>
                                      <dd className="mt-1 text-base leading-relaxed text-[#2e271e]">{v}</dd>
                                    </div>
                                  ))}
                                </dl>
                                <blockquote className="mt-7 border-l-4 border-[#8a3b12] pl-4">
                                  <p className="serif text-xl font-semibold leading-snug">{p.decision.title}</p>
                                  <p className="mt-1 text-base leading-relaxed text-[#2e271e]">{p.decision.text}</p>
                                </blockquote>
                              </div>
                              <div>
                                <Screens project={p} tone="paper" className="w-full" />
                                <dl className="mt-6 space-y-5">
                                  {(
                                    [
                                      ["The result", p.story.outcome],
                                      ["What I would change", p.story.change],
                                    ] as const
                                  ).map(([k, v]) => (
                                    <div key={k}>
                                      <dt className="serif text-lg font-semibold italic">{k}</dt>
                                      <dd className="mt-1 text-base leading-relaxed text-[#2e271e]">{v}</dd>
                                    </div>
                                  ))}
                                </dl>
                                <p className="mt-6 text-sm text-[#5b5143]">
                                  {p.year} · {p.role} · {p.tags.join(", ")}
                                </p>
                              </div>
                            </div>
                          </div>
                        </m.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ol>
          </section>

          <section id="path" className="scroll-mt-8 border-b border-[#1f1a14]/25 py-12" aria-labelledby="path-title">
            <Rise>
              <h2 id="path-title" className={label}>
                Along the way
              </h2>
              <ol className="mt-6 space-y-7">
                {TIMELINE.map((t) => (
                  <li key={t.title} className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:gap-6">
                    <span className="font-mono text-sm text-[#8a3b12]">{t.when}</span>
                    <span>
                      <span className="serif block text-2xl leading-snug">{t.title}</span>
                      <span className="block text-sm text-[#5b5143]">{t.where}</span>
                      <span className="mt-1 block text-base text-[#2e271e]">{t.line}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </Rise>
          </section>

          <section className="border-b border-[#1f1a14]/25 py-12" aria-labelledby="skills-title">
            <Rise>
              <h2 id="skills-title" className={label}>
                What I am good at, and the proof
              </h2>
              <ul className="mt-4">
                {PROJECTS.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-[#1f1a14]/10 py-3">
                    <span className="serif text-xl">{p.proves}</span>
                    <button type="button" onClick={() => jumpTo(p.id)} className={`${link} text-sm text-[#8a3b12]`}>
                      See {p.title}
                    </button>
                  </li>
                ))}
              </ul>
            </Rise>
          </section>

          <section id="words" className="scroll-mt-8 border-b border-[#1f1a14]/25 py-12" aria-labelledby="words-title">
            <h2 id="words-title" className={label}>
              Kind words
            </h2>
            <div className="mt-6 grid gap-10 md:grid-cols-2">
              {TESTIMONIALS.map((t, i) => (
                <Rise key={t.name} delay={i * 0.08} className={i === 0 ? "md:col-span-2" : ""}>
                  <figure>
                    <blockquote className={`serif italic leading-snug ${i === 0 ? "text-3xl sm:text-4xl" : "text-2xl"}`}>
                      &ldquo;{t.quote}&rdquo;
                    </blockquote>
                    <figcaption className="mt-2 text-sm text-[#5b5143]">
                      {t.name}, {t.role}
                    </figcaption>
                  </figure>
                </Rise>
              ))}
            </div>
          </section>

          <section className="border-b border-[#1f1a14]/25 py-12" aria-labelledby="notes-title">
            <Rise>
              <h2 id="notes-title" className={label}>
                Notes I have written
              </h2>
              <ul className="mt-4">
                {NOTES.map((n) => (
                  <li key={n.title} className="flex items-baseline justify-between gap-4 border-b border-[#1f1a14]/10 py-3.5">
                    <span className="serif text-xl leading-snug">{n.title}</span>
                    <span className="shrink-0 font-mono text-xs text-[#5b5143]">{n.read}</span>
                  </li>
                ))}
              </ul>
            </Rise>
          </section>

          <section id="hello" className="scroll-mt-8 pt-16" aria-labelledby="hello-title">
            <Rise>
              <h2 id="hello-title" className="serif max-w-2xl text-4xl leading-tight sm:text-5xl">
                If this sounds like the person you need, write to me.
              </h2>
              <a
                href={`mailto:${PERSON.email}`}
                onClick={onContact}
                className={`${link} serif mt-5 text-3xl italic text-[#8a3b12]`}
              >
                {PERSON.email}
              </a>
              <p className="mt-12 text-sm text-[#5b5143]">Demo portfolio: this person, the employers and the projects are fictional.</p>
            </Rise>
          </section>
        </div>
      </div>
    </div>
  );
}
