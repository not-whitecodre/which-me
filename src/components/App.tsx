"use client";

import { useEffect, useRef, useState } from "react";
import { INTENTS, ITEMS, PICKS, SCENARIO, scoreItems, TYPE_INFO, type EmployerType, type Intent } from "@/lib/quiz";
import type { Design } from "@/lib/flagsmith";
import { PERSON } from "@/lib/projects";
import type { EventName } from "@/lib/types";
import StoryPortfolio from "./StoryPortfolio";
import WallPortfolio from "./WallPortfolio";

type Stage = "intro" | "task" | "intent" | "result" | "portfolio";
type Decision = "shortlisted" | "passed";

const DESIGN_NAME: Record<Design, string> = { story: "story-first", wall: "proof-first" };

const btn =
  "inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-shell-ink bg-pop px-6 text-base font-bold text-shell-ink transition duration-150 active:translate-y-0.5 disabled:opacity-50";
const choice =
  "min-h-14 w-full rounded-xl border-2 border-shell-ink px-4 py-3 text-left text-base font-medium shadow-[3px_3px_0_0_#14130f] transition duration-150 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none";

async function post(path: string, body: unknown): Promise<Response | null> {
  try {
    return await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    return null;
  }
}

export default function App() {
  const [stage, setStage] = useState<Stage>("intro");
  const [picked, setPicked] = useState<string[]>([]);
  const [type, setType] = useState<EmployerType | null>(null);
  const [design, setDesign] = useState<Design | null>(null);
  const [counted, setCounted] = useState(false);
  const [preview, setPreview] = useState<Design | null>(null);
  const [sheet, setSheet] = useState(false);
  const [decision, setDecision] = useState<Decision | null>(null);
  const sent = useRef<Set<string>>(new Set());
  const topRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    topRef.current?.focus({ preventScroll: true });
  }, [stage]);

  function toggle(id: string) {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < PICKS ? [...p, id] : p));
  }

  async function finish(intent: Intent) {
    const t = scoreItems(picked);
    setType(t);
    setStage("result");
    // This is the moment the design is chosen and shown, so Flagsmith records the exposure here.
    const res = await post("/api/start", { type: t, intent });
    const data = res && res.ok ? ((await res.json()) as { design?: Design; counted?: boolean }) : null;
    setDesign(data?.design === "wall" ? "wall" : "story");
    setCounted(data?.counted === true);
  }

  // Each event is sent once. A preview of the other design is never counted.
  function track(event: EventName) {
    if (!counted || preview || sent.current.has(event)) return;
    sent.current.add(event);
    void post("/api/event", { event });
  }

  function decide(d: Decision) {
    if (decision) return;
    setDecision(d);
    track(d);
    setTimeout(() => setSheet(true), 500);
  }

  function restart() {
    setStage("intro");
    setPicked([]);
    setType(null);
    setDesign(null);
    setCounted(false);
    setPreview(null);
    setSheet(false);
    setDecision(null);
    sent.current = new Set();
  }

  const shown = preview ?? design ?? "story";

  if (stage === "portfolio") {
    return (
      <>
        {shown === "story" ? (
          <StoryPortfolio onOpen={() => track("project_opened")} onContact={() => track("contact_clicked")} />
        ) : (
          <WallPortfolio onOpen={() => track("project_opened")} onContact={() => track("contact_clicked")} />
        )}

        <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-shell-ink bg-shell px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 text-shell-ink">
          <div className="mx-auto flex max-w-3xl items-center gap-2">
            <button
              type="button"
              onClick={() => setSheet(true)}
              aria-label="About this live experiment"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-shell-ink bg-card"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-pop" aria-hidden="true" />
            </button>
            {preview ? (
              <p className="flex-1 text-sm font-medium">Previewing the other design. Nothing here is counted.</p>
            ) : decision ? (
              <p className="flex-1 text-sm font-medium">Saved: you chose to {decision === "shortlisted" ? "shortlist" : "pass on"} {PERSON.name.split(" ")[0]}.</p>
            ) : (
              <>
                <p className="hidden flex-1 text-sm font-medium sm:block">Would you shortlist {PERSON.name.split(" ")[0]} for the contract?</p>
                <button type="button" onClick={() => decide("shortlisted")} className={`${btn} flex-1 sm:flex-none`}>
                  Shortlist
                </button>
                <button type="button" onClick={() => decide("passed")} className={`${btn} flex-1 bg-card sm:flex-none`}>
                  Pass
                </button>
              </>
            )}
          </div>
        </div>

        {sheet && design && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-6" onClick={() => setSheet(false)}>
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="exp-title"
              onClick={(e) => e.stopPropagation()}
              className="wm-sheet max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border-2 border-shell-ink bg-shell p-6 text-shell-ink sm:rounded-3xl"
            >
              <h2 id="exp-title" className="text-2xl font-bold leading-tight">
                You are part of an experiment
              </h2>
              <p className="mt-3 text-base leading-snug">
                A Flagsmith flag picked your portfolio design at random. You saw the <b>{DESIGN_NAME[design]}</b> design.
                {counted
                  ? " We measure whether visitors open a project, reach for the contact link, and shortlist the developer."
                  : " Flagsmith could not be reached, so nothing from this visit is counted."}
              </p>
              {type && (
                <p className="mt-3 text-base leading-snug">
                  You were <b>{TYPE_INFO[type].name}</b>. {TYPE_INFO[type].line}
                </p>
              )}
              <p className="mt-3 text-sm text-shell-soft">
                We keep a random ID in a cookie, plus your type and your hiring answer as anonymous labels. Nothing else. The person and
                projects are fictional.
              </p>
              <div className="mt-5 flex flex-col gap-3">
                <button
                  type="button"
                  className={btn}
                  onClick={() => {
                    setPreview(design === "story" ? "wall" : "story");
                    setSheet(false);
                  }}
                >
                  See the other design (not counted)
                </button>
                {preview && (
                  <button type="button" className={`${btn} bg-card`} onClick={() => { setPreview(null); setSheet(false); }}>
                    Back to the design I saw
                  </button>
                )}
                <a href="/results" target="_blank" rel="noopener" className={`${btn} bg-card`}>
                  See how others chose
                </a>
                <button type="button" className={`${btn} bg-card`} onClick={restart}>
                  Take the test again
                </button>
                <button type="button" className="min-h-11 text-sm underline" onClick={() => setSheet(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center px-5 py-10">
      <div key={stage} className="wm-rise">
        {stage === "intro" && (
          <>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-shell-soft">Which Me? · a 30-second hiring task</p>
            <h1 ref={topRef} tabIndex={-1} className="mt-4 text-[2.6rem] font-bold leading-[0.98] tracking-tight sm:text-6xl">
              What kind of hiring manager are you?
            </h1>
            <p className="mt-5 text-lg leading-snug text-shell-soft">
              Pick what you would check first. Then look at a developer&apos;s portfolio the way you would at work, and decide.
            </p>
            <button type="button" className={`${btn} mt-8 w-full sm:w-auto`} onClick={() => setStage("task")}>
              Start
            </button>
            <p className="mt-8 text-sm text-shell-soft">
              This is a live A/B test built with Flagsmith. A random ID in a cookie links your answers to what you see. No account, no
              name, no email.
            </p>
          </>
        )}

        {stage === "task" && (
          <>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-shell-soft">
              Step 1 of 2 · {picked.length} of {PICKS} picked
            </p>
            <h1 ref={topRef} tabIndex={-1} className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
              {SCENARIO}
            </h1>
            <p className="mt-2 text-lg leading-snug">
              Pick the <b>{PICKS} things</b> you would want to see first.
            </p>
            <ul className="wm-stag mt-5 space-y-3">
              {ITEMS.map((it) => {
                const on = picked.includes(it.id);
                return (
                  <li key={it.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      disabled={!on && picked.length >= PICKS}
                      onClick={() => toggle(it.id)}
                      className={`${choice} ${on ? "bg-pop" : "bg-card"} disabled:opacity-45`}
                    >
                      {it.text}
                    </button>
                  </li>
                );
              })}
            </ul>
            <button type="button" className={`${btn} mt-6 w-full`} disabled={picked.length !== PICKS} onClick={() => setStage("intent")}>
              {picked.length === PICKS ? "Continue" : `Pick ${PICKS - picked.length} more`}
            </button>
          </>
        )}

        {stage === "intent" && (
          <>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-shell-soft">Step 2 of 2</p>
            <h1 ref={topRef} tabIndex={-1} className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
              Are you hiring for a developer role in the next 3 months?
            </h1>
            <p className="mt-2 text-shell-soft">So we can tell real hiring managers from curious visitors.</p>
            <ul className="wm-stag mt-6 space-y-3">
              {INTENTS.map((o) => (
                <li key={o.id}>
                  <button type="button" onClick={() => void finish(o.id)} className={`${choice} bg-card`}>
                    {o.text}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {stage === "result" && type && (
          <>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-shell-soft">Your result</p>
            <h1 ref={topRef} tabIndex={-1} className="mt-4 text-5xl font-bold leading-[0.98] tracking-tight sm:text-6xl">
              You are {TYPE_INFO[type].name}.
            </h1>
            <p className="mt-5 text-lg leading-snug">{TYPE_INFO[type].line}</p>
            <p className="mt-4 text-shell-soft">
              Here is a developer applying for the contract. Look around, then shortlist or pass.
            </p>
            <button type="button" className={`${btn} mt-8 w-full sm:w-auto`} disabled={design === null} onClick={() => setStage("portfolio")}>
              {design === null ? "Getting the portfolio…" : "Show me the portfolio"}
            </button>
          </>
        )}
      </div>
    </main>
  );
}
