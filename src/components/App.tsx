"use client";

import { useEffect, useRef, useState } from "react";
import { QUESTIONS, scoreQuiz, TYPE_INFO, type EmployerType } from "@/lib/quiz";
import type { Design } from "@/lib/flagsmith";
import type { EventName } from "@/lib/types";
import StoryPortfolio from "./StoryPortfolio";
import WallPortfolio from "./WallPortfolio";

type Stage = "intro" | "quiz" | "result" | "portfolio";

const DESIGN_NAME: Record<Design, string> = { story: "story-first", wall: "proof-first" };

const btn =
  "inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-shell-ink bg-pop px-6 text-base font-bold text-shell-ink transition duration-150 active:translate-y-0.5 disabled:opacity-50";

async function post(path: string, body: unknown): Promise<Response | null> {
  try {
    return await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    return null;
  }
}

export default function App() {
  const [stage, setStage] = useState<Stage>("intro");
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState<EmployerType[]>([]);
  const [type, setType] = useState<EmployerType | null>(null);
  const [design, setDesign] = useState<Design | null>(null);
  const [counted, setCounted] = useState(false);
  const [preview, setPreview] = useState<Design | null>(null);
  const [sheet, setSheet] = useState(false);
  const sent = useRef<Set<string>>(new Set());
  const topRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    topRef.current?.focus({ preventScroll: true });
  }, [stage, qi]);

  async function finish(all: EmployerType[]) {
    const t = scoreQuiz(all);
    setType(t);
    setStage("result");
    // This is the moment the design is chosen and shown, so Flagsmith records the exposure here.
    const res = await post("/api/start", { type: t });
    const data = res && res.ok ? ((await res.json()) as { design?: Design; counted?: boolean }) : null;
    setDesign(data?.design === "wall" ? "wall" : "story");
    setCounted(data?.counted === true);
  }

  function answer(t: EmployerType) {
    const all = [...answers, t];
    setAnswers(all);
    if (qi + 1 < QUESTIONS.length) setQi(qi + 1);
    else void finish(all);
  }

  // Each event is sent once. A preview of the other design is never counted.
  function track(event: EventName) {
    if (!counted || preview || sent.current.has(event)) return;
    sent.current.add(event);
    void post("/api/event", { event });
  }

  function restart() {
    setStage("intro");
    setQi(0);
    setAnswers([]);
    setType(null);
    setDesign(null);
    setCounted(false);
    setPreview(null);
    setSheet(false);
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
        <button
          type="button"
          onClick={() => setSheet(true)}
          className="fixed bottom-4 left-4 z-30 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-shell-ink bg-shell px-4 text-sm font-bold text-shell-ink shadow-[3px_3px_0_0_#14130f]"
        >
          <span className="h-2 w-2 rounded-full bg-pop" aria-hidden="true" />
          Live experiment
        </button>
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
                  ? " We measure one thing: whether visitors open a project, and whether they reach for the contact link."
                  : " Flagsmith could not be reached, so nothing from this visit is counted."}
              </p>
              <p className="mt-3 text-sm text-shell-soft">
                We keep a random ID in a cookie and your test result ({type ? TYPE_INFO[type].name : ""}) as an anonymous label. Nothing
                else. The person and projects are fictional.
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
      <div key={`${stage}-${qi}`} className="wm-rise">
        {stage === "intro" && (
          <>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-shell-soft">Which Me? · a 20-second test</p>
            <h1 ref={topRef} tabIndex={-1} className="mt-4 text-[2.6rem] font-bold leading-[0.98] tracking-tight outline-none sm:text-6xl">
              Which kind of employer are you?
            </h1>
            <p className="mt-5 text-lg leading-snug text-shell-soft">
              Three quick questions. Then you will see a developer portfolio, and we will see what you do with it.
            </p>
            <button type="button" className={`${btn} mt-8 w-full sm:w-auto`} onClick={() => setStage("quiz")}>
              Start the test
            </button>
            <p className="mt-8 text-sm text-shell-soft">
              This is a live A/B test built with Flagsmith. A random ID in a cookie links your answers to what you see. No account, no
              name, no email.
            </p>
          </>
        )}

        {stage === "quiz" && (
          <>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-shell-soft">
              Question {qi + 1} of {QUESTIONS.length}
            </p>
            <div className="mt-3 flex gap-2" aria-hidden="true">
              {QUESTIONS.map((_, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= qi ? "bg-shell-ink" : "bg-shell-ink/15"}`} />
              ))}
            </div>
            <h1 ref={topRef} tabIndex={-1} className="mt-6 text-3xl font-bold leading-tight outline-none sm:text-4xl">
              {QUESTIONS[qi].prompt}
            </h1>
            <ul className="mt-6 space-y-3">
              {QUESTIONS[qi].options.map((o) => (
                <li key={o.text}>
                  <button
                    type="button"
                    onClick={() => answer(o.type)}
                    className="min-h-14 w-full rounded-xl border-2 border-shell-ink bg-card px-4 py-3 text-left text-base font-medium shadow-[3px_3px_0_0_#14130f] transition duration-150 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                  >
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
            <h1 ref={topRef} tabIndex={-1} className="mt-4 text-5xl font-bold leading-[0.98] tracking-tight outline-none sm:text-6xl">
              You are {TYPE_INFO[type].name}.
            </h1>
            <p className="mt-5 text-lg leading-snug">{TYPE_INFO[type].line}</p>
            <p className="mt-4 text-shell-soft">Now look at this developer&apos;s portfolio the way you would at work.</p>
            <button type="button" className={`${btn} mt-8 w-full sm:w-auto`} disabled={design === null} onClick={() => setStage("portfolio")}>
              {design === null ? "Getting the portfolio…" : "Show me the portfolio"}
            </button>
          </>
        )}
      </div>
    </main>
  );
}
