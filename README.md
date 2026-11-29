# Which Me?

**A developer portfolio that A/B tests itself with Flagsmith.**
A 30-second hiring task, then one of two portfolio designs chosen at random by a feature flag. We measure what the visitor does next.

Built for the Toggle Wars hackathon (Track 1: Test Something Real).

> The developer, the employers, the quotes and every project in the portfolio are **fictional demo content**. Both designs read exactly the same data, so the only thing that differs between them is the design.

## The experiment

**Question:** do hiring managers engage more with a *scan-first* portfolio or a *story-first* one?

| | Control: `story` | Variation: `wall` |
|---|---|---|
| Design | Editorial layout: serif type, case studies you read top to bottom | Bento grid: every number, skill and project visible at once, light and dark theme |
| Bet | Reviewers reward reasoning | Reviewers reward fast proof |

- **Hypothesis:** the scan-first (`wall`) portfolio will get at least 10% more visitors to open a project than the story-first one, within 3 days.
- **Flag:** `portfolio_design` (multivariate, remote evaluation). Its value is the design name. Anything that is not exactly `wall` renders the control, so a typo in the dashboard cannot break the page.
- **Split:** 50/50, 100% rollout.
- **Exposure:** recorded the moment the design is shown (`getExperimentFlag` in `src/app/api/start/route.ts`).
- **Metrics**
  - `project_opened` (Occurrence, **primary**, higher is better): fires early in a visit, as the hackathon tip recommends.
  - `contact_clicked` (Occurrence, secondary).
  - `shortlisted` (Occurrence, secondary): the visitor's final decision.
  - `passed` (Occurrence, guardrail, should not increase).
- **Identity:** one random id per visitor in a cookie, so the same person always sees the same design. Never a fresh id per request.

### Why a quiz?

A bare "pick the design you like" would be a poll, not an experiment. The visitor is given a concrete hiring task instead:

1. *You are hiring a junior full-stack developer for a 3-month remote contract. Pick the 3 things you would want to see first.* Their picks decide an employer type: Skimmer, Deep Reader, Culture Scout or Code Checker.
2. *Are you hiring in the next 3 months?* This separates real hiring managers from curious visitors.
3. They see **one** design (chosen by Flagsmith), look around, and shortlist or pass.

The type and the hiring answer are stored as **traits** on the visitor's Flagsmith identity, so they can be used for Segments. After deciding, the visitor is told which design they got, can preview the other one (never counted), and can retake the test.

### Reading the result honestly

- Decide the target number of exposures per variation **before** reading results, and do not stop at the first good-looking number.
- Report the win probability **and** the credible interval. If the interval crosses zero, the honest statement is "not enough traffic to call it".
- Traffic comes from real visitors (LinkedIn, X and friends), so the sample is small. Visitors are not representative of all hiring managers.
- Previews of the other design and Flagsmith outages are never counted.

## Flagsmith features used

Feature flags (multivariate), Experimentation (primary metric, secondary metrics and a guardrail), Remote evaluation through the Node SDK, Traits and Segments, the Flagsmith CLI, and the Admin API. Flagsmith Cloud.

The flag, the metrics and the experiment were created with the **Flagsmith CLI and Admin API** (driven by a coding agent), then captured as an approval-gated setup tool (see below). A human reviews the plan and presses start.

## Run it yourself

```bash
npm install
cp .env.example .env.local     # add your Flagsmith server-side environment key
npm run dev                    # http://localhost:3000
npm test                       # quiz logic
```

### Set up the experiment with the approval-gated tool

`scripts/setup-experiment.mjs` creates the flag, the metrics and the experiment from a spec file (`experiment.json`) using the Flagsmith CLI's own login. A human stays in charge:

```bash
flagsmith login && flagsmith init          # once: log in and bind this folder to your project
npm run setup:experiment -- --plan         # show what it would do, change nothing
npm run setup:experiment                   # show the plan, then ask
```

1. It reads the current state and prints a plan: what already exists (reused) and what **WILL CREATE**.
2. It changes nothing until you type `yes`.
3. It creates the missing flag, metrics and experiment, but **leaves the experiment unstarted**.
4. Starting is a separate step: it only starts when you type `start`. Pressing Enter, or ending the input, leaves it for the dashboard.
5. Running it twice is safe. Existing items are reused, never duplicated. Pass `--env <client-side key>` to target another environment.

It replaces about a dozen CLI and API calls, and the manual clicking, with one reviewed command. Metric names, events and the hypothesis live in a file you can read in a pull request.

Remote evaluation only: **do not** turn on local evaluation, or experiments will not record.

## How it works

```
quiz (client)  ->  POST /api/start  -> getExperimentFlag("portfolio_design", id, traits)   [exposure + traits]
                                    <- design: "story" | "wall"
portfolio      ->  POST /api/event  -> trackEvent("project_opened" | "contact_clicked" | "shortlisted" | "passed")
```

- `src/app/api/start/route.ts` assigns the design, records the exposure, stores the traits.
- `src/app/api/event/route.ts` records conversions under the same visitor id.
- `src/components/StoryPortfolio.tsx` and `src/components/WallPortfolio.tsx` are the two designs.
- `src/lib/tally.ts` and `src/app/results` are the live tally.
- `src/lib/projects.ts` is the shared demo content. `src/lib/quiz.ts` is the hiring task.
- All app screens and cover art are generated SVG, so there are no image files or licences to worry about.

## The live tally (`/results`)

A small public page shows how visitors reacted to each design, and the shortlist rate by employer type. It is for curiosity and for the demo: **Flagsmith is the source of truth for the experiment**, and this tally can differ slightly from its numbers.

- Counts live in Redis (Upstash) as HyperLogLog sets, which store only a count, never the ids that were added.
- Any group smaller than 5 people is hidden.
- It only counts visitors the experiment counts, and a preview of the other design is never counted.
- If Redis is not connected, the site works exactly the same and the page says the tally is not connected.
- Optional setup: add the Upstash Redis integration in Vercel (it sets `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`, or the `KV_REST_API_*` equivalents).

## Privacy

Two cookies: a random visitor id, and which design and type you were given (so the tally cannot be pushed around by the browser). Your employer type and hiring answer are stored as anonymous Flagsmith traits. No name, no email, no account. The page says so before the test starts.

## Accessibility and motion

Every animation respects the visitor's "reduce motion" setting. Nothing depends on hover. The layout works from 320 px wide.

## Tech

Next.js (App Router), TypeScript, Tailwind CSS, Motion, the Flagsmith Node SDK.
