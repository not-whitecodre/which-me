"use client";

import { useState } from "react";
import { PERSON, PROJECTS } from "@/lib/projects";
import Cover from "./Cover";

/**
 * Design A, "story-first": one calm column, a big sentence about who I am, then each project told as a case study.
 * Reading is the point. A project opens in place.
 */
export default function StoryPortfolio({ onOpen, onContact }: { onOpen: (id: string) => void; onContact: () => void }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="story min-h-dvh">
      <div className="mx-auto w-full max-w-2xl px-5 pb-28 pt-6 sm:px-8">
        <header className="flex items-baseline justify-between">
          <p className="serif text-lg font-semibold italic">{PERSON.name}</p>
          <a href="#hello" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">
            Say hello
          </a>
        </header>

        <section className="pb-14 pt-14 sm:pt-20" aria-labelledby="intro">
          <p className="text-sm uppercase tracking-[0.18em] text-[#8a3b12]">
            {PERSON.role} · {PERSON.status}
          </p>
          <h1 id="intro" className="serif mt-5 text-[2.05rem] font-normal leading-[1.14] sm:text-5xl sm:leading-[1.1]">
            {PERSON.intro}
          </h1>
        </section>

        <section aria-labelledby="work">
          <h2 id="work" className="border-b border-[#1f1a14]/25 pb-3 text-sm uppercase tracking-[0.18em] text-[#5b5143]">
            Selected work, told as stories
          </h2>
          <ol>
            {PROJECTS.map((p, i) => {
              const open = openId === p.id;
              return (
                <li key={p.id} className="border-b border-[#1f1a14]/25">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`story-${p.id}`}
                    onClick={() => {
                      if (!open) onOpen(p.id);
                      setOpenId(open ? null : p.id);
                    }}
                    className="group flex w-full items-start gap-4 py-6 text-left"
                  >
                    <span className="mt-2 w-7 shrink-0 font-mono text-sm text-[#8a3b12]">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1">
                      <span className="serif block text-[1.6rem] leading-tight underline-offset-4 group-hover:underline sm:text-3xl">
                        {p.title}
                      </span>
                      <span className="mt-1 block text-base text-[#4a4034]">{p.line}</span>
                      <span className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-[#8a3b12]">
                        {open ? "Close the story" : "Read the story"} {open ? "−" : "+"}
                      </span>
                    </span>
                  </button>
                  {open && (
                    <div id={`story-${p.id}`} className="wm-rise pb-10 pl-11">
                      <Cover project={p} tone="paper" className="mb-6 aspect-[5/3] w-full rounded-sm" />
                      <dl className="space-y-5">
                        {(
                          [
                            ["The problem", p.story.problem],
                            ["What I did", p.story.approach],
                            ["What was hard", p.story.challenge],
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

        <section id="hello" className="scroll-mt-6 pt-16" aria-labelledby="hello-title">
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
          <p className="mt-10 text-sm text-[#5b5143]">Demo portfolio: this person and these projects are fictional.</p>
        </section>
      </div>
    </div>
  );
}
