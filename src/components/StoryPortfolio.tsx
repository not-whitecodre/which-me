"use client";

import { useState } from "react";
import { NOTES, PERSON, PROJECTS, TESTIMONIALS, TIMELINE } from "@/lib/projects";
import Cover from "./Cover";
import Screens from "./Screens";

const label = "text-sm uppercase tracking-[0.18em] text-[#5b5143]";

/**
 * Design A, "story-first": one calm column. You read your way down: who I am, how I work, each project told as a
 * case study, the people who vouch for me. Reading is the point. A project opens in place.
 */
export default function StoryPortfolio({ onOpen, onContact }: { onOpen: (id: string) => void; onContact: () => void }) {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggle = (id: string) => {
    if (openId !== id) onOpen(id);
    setOpenId(openId === id ? null : id);
  };
  const jumpTo = (id: string) => {
    if (openId !== id) onOpen(id);
    setOpenId(id);
    requestAnimationFrame(() => document.getElementById(`work-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <div className="story min-h-dvh">
      <div className="mx-auto w-full max-w-2xl px-5 pb-32 pt-6 sm:px-8">
        <header className="flex flex-wrap items-baseline justify-between gap-x-6">
          <p className="serif text-lg font-semibold italic">{PERSON.name}</p>
          <nav aria-label="Sections" className="-mr-2 flex text-sm">
            {[
              ["About", "#about"],
              ["Work", "#work"],
              ["Words", "#words"],
              ["Hello", "#hello"],
            ].map(([t, h]) => (
              <a key={h} href={h} className="inline-flex min-h-11 items-center px-2 underline-offset-4 hover:underline">
                {t}
              </a>
            ))}
          </nav>
        </header>

        <section className="pb-12 pt-12 sm:pt-20" aria-labelledby="intro">
          <p className="text-sm uppercase tracking-[0.18em] text-[#8a3b12]">
            {PERSON.role} · {PERSON.status}
          </p>
          <h1 id="intro" className="serif mt-5 text-[2.05rem] font-normal leading-[1.14] sm:text-5xl sm:leading-[1.1]">
            {PERSON.intro}
          </h1>
        </section>

        <section id="about" className="scroll-mt-6 border-t border-[#1f1a14]/25 py-10" aria-labelledby="about-title">
          <h2 id="about-title" className={label}>
            About
          </h2>
          {PERSON.about.map((p) => (
            <p key={p} className="serif mt-5 text-xl leading-relaxed text-[#2e271e] sm:text-[1.4rem]">
              {p}
            </p>
          ))}
          <dl className="mt-8 grid grid-cols-3 gap-4">
            {PERSON.facts.map((f) => (
              <div key={f.label}>
                <dt className="serif text-4xl text-[#8a3b12]">{f.value}</dt>
                <dd className="mt-1 text-sm text-[#5b5143]">{f.label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="work" className="scroll-mt-6" aria-labelledby="work-title">
          <h2 id="work-title" className={`${label} border-y border-[#1f1a14]/25 py-3`}>
            Work, told as stories
          </h2>
          <ol>
            {PROJECTS.map((p, i) => {
              const open = openId === p.id;
              return (
                <li key={p.id} id={`work-${p.id}`} className="scroll-mt-4 border-b border-[#1f1a14]/25">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`story-${p.id}`}
                    onClick={() => toggle(p.id)}
                    className="group flex w-full items-start gap-4 py-6 text-left"
                  >
                    <span className="mt-2 w-7 shrink-0 font-mono text-sm text-[#8a3b12]">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1">
                      <span className="serif block text-[1.6rem] leading-tight underline-offset-4 group-hover:underline sm:text-3xl">
                        {p.title}
                      </span>
                      <span className="mt-1 block text-base text-[#4a4034]">{p.line}</span>
                      <span className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-[#8a3b12]">
                        {open ? "Close the story −" : `Read the story · ${p.duration} +`}
                      </span>
                    </span>
                  </button>
                  {open && (
                    <div id={`story-${p.id}`} className="wm-rise pb-10 sm:pl-11">
                      <Cover project={p} tone="paper" className="aspect-[5/2] w-full rounded-sm" />
                      <dl className="mt-5 grid grid-cols-3 gap-3 border-y border-[#1f1a14]/20 py-4">
                        {p.stats.map((s) => (
                          <div key={s.label}>
                            <dt className="serif text-2xl text-[#8a3b12]">{s.value}</dt>
                            <dd className="text-xs text-[#5b5143]">{s.label}</dd>
                          </div>
                        ))}
                      </dl>
                      <dl className="mt-6 space-y-5">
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
                      <blockquote className="my-7 border-l-4 border-[#8a3b12] pl-4">
                        <p className="serif text-xl font-semibold leading-snug">{p.decision.title}</p>
                        <p className="mt-1 text-base leading-relaxed text-[#2e271e]">{p.decision.text}</p>
                      </blockquote>
                      <Screens project={p} tone="paper" className="mb-6 w-full" />
                      <dl className="space-y-5">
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
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        <section className="border-b border-[#1f1a14]/25 py-10" aria-labelledby="path-title">
          <h2 id="path-title" className={label}>
            Along the way
          </h2>
          <ol className="mt-5 space-y-6">
            {TIMELINE.map((t) => (
              <li key={t.title} className="grid grid-cols-[5.5rem_1fr] gap-4">
                <span className="font-mono text-sm text-[#8a3b12]">{t.when}</span>
                <span>
                  <span className="serif block text-xl leading-snug">{t.title}</span>
                  <span className="block text-sm text-[#5b5143]">{t.where}</span>
                  <span className="mt-1 block text-base text-[#2e271e]">{t.line}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-b border-[#1f1a14]/25 py-10" aria-labelledby="skills-title">
          <h2 id="skills-title" className={label}>
            What I am good at, and the proof
          </h2>
          <ul className="mt-4">
            {PROJECTS.map((p) => (
              <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-[#1f1a14]/10 py-3">
                <span className="serif text-lg">{p.proves}</span>
                <button type="button" onClick={() => jumpTo(p.id)} className="inline-flex min-h-11 items-center text-sm text-[#8a3b12] underline underline-offset-4">
                  See {p.title}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section id="words" className="scroll-mt-6 border-b border-[#1f1a14]/25 py-10" aria-labelledby="words-title">
          <h2 id="words-title" className={label}>
            Kind words
          </h2>
          <div className="mt-6 space-y-8">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name}>
                <blockquote className="serif text-2xl italic leading-snug">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-2 text-sm text-[#5b5143]">
                  {t.name}, {t.role}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="border-b border-[#1f1a14]/25 py-10" aria-labelledby="notes-title">
          <h2 id="notes-title" className={label}>
            Notes I have written
          </h2>
          <ul className="mt-4">
            {NOTES.map((n) => (
              <li key={n.title} className="flex items-baseline justify-between gap-4 border-b border-[#1f1a14]/10 py-3">
                <span className="serif text-lg leading-snug">{n.title}</span>
                <span className="shrink-0 font-mono text-xs text-[#5b5143]">{n.read}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="hello" className="scroll-mt-6 pt-14" aria-labelledby="hello-title">
          <h2 id="hello-title" className="serif text-3xl leading-tight sm:text-4xl">
            If this sounds like the person you need, write to me.
          </h2>
          <a
            href={`mailto:${PERSON.email}`}
            onClick={onContact}
            className="serif mt-4 inline-flex min-h-11 items-center text-2xl italic text-[#8a3b12] underline underline-offset-4"
          >
            {PERSON.email}
          </a>
          <p className="mt-10 text-sm text-[#5b5143]">Demo portfolio: this person, the employers and the projects are fictional.</p>
        </section>
      </div>
    </div>
  );
}
