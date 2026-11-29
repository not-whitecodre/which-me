#!/usr/bin/env node
/**
 * Set up a Flagsmith A/B experiment from a spec file, with a human in the loop.
 *
 *   node scripts/setup-experiment.mjs experiment.json            # show the plan, ask, apply, ask before starting
 *   node scripts/setup-experiment.mjs experiment.json --plan     # show the plan only, change nothing
 *   node scripts/setup-experiment.mjs experiment.json --env <client-side environment key>
 *
 * It uses the Flagsmith CLI's own login (run `flagsmith login` and `flagsmith init` first) and the Admin API.
 * It never changes anything until you type "yes", and it never starts an experiment until you type "start".
 * Running it twice is safe: anything that already exists is reused, not duplicated.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import readline from "node:readline/promises";

const args = process.argv.slice(2);
const flagValue = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const planOnly = args.includes("--plan");
const envOverride = flagValue("env");
const specPath = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--env") ?? "experiment.json";

const die = (msg) => {
  console.error(`\nStopped: ${msg}`);
  process.exit(1);
};

/** Runs the Flagsmith CLI. `api` calls take a JSON body on stdin. Returns parsed JSON (or null for an empty reply). */
function cli(cliArgs, body) {
  try {
    const out = execFileSync("flagsmith", cliArgs, { input: body === undefined ? undefined : JSON.stringify(body), encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] });
    try {
      return out.trim() ? JSON.parse(out) : null;
    } catch {
      return null; // some commands print a plain confirmation instead of JSON
    }
  } catch (e) {
    const text = `${e.stderr ?? ""}${e.stdout ?? ""}`.trim().split("\n").slice(0, 3).join(" | ");
    throw new Error(`flagsmith ${cliArgs.slice(0, 3).join(" ")} failed: ${text || e.message}`);
  }
}
const apiGet = (path) => cli(["api", path]);
const apiPost = (path, body) => cli(["api", path, "--input", "-"], body);

// ---- read the spec -------------------------------------------------------------------------------------------
if (!existsSync(specPath)) die(`spec file not found: ${specPath}`);
const spec = JSON.parse(readFileSync(specPath, "utf8"));
const need = (cond, msg) => cond || die(`spec problem: ${msg}`);
need(spec.feature?.name, "feature.name is required");
need(spec.feature?.variants?.length >= 1, "feature.variants needs at least one variant");
need(spec.experiment?.name && spec.experiment?.hypothesis, "experiment.name and experiment.hypothesis are required");
need(spec.experiment?.metrics?.length >= 1, "experiment.metrics needs at least one metric (the first one is the primary)");

const environment = envOverride ?? (existsSync("flagsmith.json") ? JSON.parse(readFileSync("flagsmith.json", "utf8")).environment : undefined);
need(environment, "no environment: pass --env <client-side key> or run `flagsmith init`");

// ---- look at what already exists (read-only) -----------------------------------------------------------------
let feature = null;
try {
  feature = cli(["feature", "get", spec.feature.name, "--json"]);
} catch {
  /* not found: it will be created */
}
const metricList = apiGet(`api/v1/environments/${environment}/experiment-metrics/`)?.results ?? [];
const metricByEvent = new Map(metricList.map((m) => [m.definition?.event, m]));
const experiments = apiGet(`api/v1/environments/${environment}/experiments/`)?.results ?? [];
const existingExperiment = experiments.find((e) => e.name === spec.experiment.name);

// ---- show the plan -------------------------------------------------------------------------------------------
const lines = [];
lines.push(["feature", spec.feature.name, feature ? `exists (id ${feature.id})` : "WILL CREATE"]);
for (const m of spec.experiment.metrics) {
  const have = metricByEvent.get(m.event);
  lines.push([`metric${m === spec.experiment.metrics[0] ? " (primary)" : ""}`, `${m.name} [${m.event}]`, have ? `exists (id ${have.id})` : "WILL CREATE"]);
}
lines.push(["experiment", spec.experiment.name, existingExperiment ? `exists, ${existingExperiment.status}` : "WILL CREATE (not started)"]);
console.log(`\nEnvironment ${environment}   Spec ${specPath}\n`);
for (const [kind, name, what] of lines) console.log(`  ${kind.padEnd(18)} ${name.padEnd(46)} ${what}`);
console.log(`\n  Hypothesis: ${spec.experiment.hypothesis}`);
console.log(`  Split: ${spec.split ?? 50}% of visitors see the variation`);

const nothingToDo = lines.every(([, , what]) => what.startsWith("exists"));
if (nothingToDo && existingExperiment?.status !== "created") {
  console.log("\nNothing to create. Everything in the spec already exists.");
  process.exit(0);
}
if (planOnly) {
  console.log("\n(--plan: nothing was changed.)");
  process.exit(0);
}

// ---- ask a human ---------------------------------------------------------------------------------------------
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
// If the input ends before an answer (for example a pipe), that counts as "no", never as "yes".
let closed = false;
const gone = new Promise((resolve) => rl.on("close", () => ((closed = true), resolve(""))));
const ask = async (q) => (closed ? "" : (await Promise.race([rl.question(q), gone])).trim().toLowerCase());

if (!nothingToDo) {
  if ((await ask('\nType "yes" to create what is marked WILL CREATE (nothing starts yet): ')) !== "yes") {
    rl.close();
    die("no changes made.");
  }
  if (!feature) {
    cli([
      "feature", "create", spec.feature.name,
      "--description", spec.feature.description ?? "",
      "--value", String(spec.feature.defaultValue),
      "--enabled",
      "--variants", JSON.stringify(spec.feature.variants.map((v) => ({ key: v.key, value: v.value, weight: 0 }))),
    ]);
    feature = cli(["feature", "get", spec.feature.name, "--json"]);
    console.log(`  created feature ${feature.name} (id ${feature.id})`);
  }
  const metricIds = [];
  for (const m of spec.experiment.metrics) {
    let have = metricByEvent.get(m.event);
    if (!have) {
      have = apiPost(`api/v1/environments/${environment}/experiment-metrics/`, {
        name: m.name,
        description: m.description ?? "",
        aggregation: m.aggregation ?? "occurrence",
        direction: m.direction ?? "up",
        definition: { event: m.event, version: 1 },
      });
      console.log(`  created metric ${m.name} (id ${have.id})`);
    }
    metricIds.push({ metric: have.id, expected_direction: m.expected ?? (m.direction === "down" ? "decrease" : "increase") });
  }
  if (!existingExperiment) {
    const split = spec.split ?? 50;
    const options = (feature.variants ?? []).map((v) => ({ multivariate_feature_option: v.id, percentage_allocation: split / spec.feature.variants.length }));
    const created = apiPost(`api/v1/environments/${environment}/experiments/`, {
      feature: feature.id,
      name: spec.experiment.name,
      hypothesis: spec.experiment.hypothesis,
      metrics: metricIds,
      experiment_rollout: {
        enabled: true,
        rollout_percentage: 100,
        feature_state_value: { type: "string", value: String(spec.feature.defaultValue) },
        multivariate_feature_state_values: options,
      },
    });
    console.log(`  created experiment ${created.name} (id ${created.id}), status ${created.status}`);
  }
}

// ---- starting is a separate, deliberate step -----------------------------------------------------------------
const current = apiGet(`api/v1/environments/${environment}/experiments/`).results.find((e) => e.name === spec.experiment.name);
if (current?.status === "created") {
  const answer = await ask('\nThe experiment is ready but NOT started. Starting it makes real visitors count.\nType "start" to start it now, or press Enter to leave it for the dashboard: ');
  if (answer === "start") {
    apiPost(`api/v1/environments/${environment}/experiments/${current.id}/start/`, {});
    console.log("  started.");
  } else {
    console.log("  left as created. Start it from the Flagsmith dashboard when you are ready.");
  }
}
rl.close();
