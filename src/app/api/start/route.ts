import { NextRequest, NextResponse } from "next/server";
import { DefaultFlag } from "@flagsmith/nodejs";
import { DESIGN_FLAG, getFlagsmith, toDesign } from "@/lib/flagsmith";
import { isIntent, isType } from "@/lib/quiz";
import { allow } from "@/lib/ratelimit";
import { recordTally } from "@/lib/tally";
import { newVisitorId, persistContext, persistVisitorId, readVisitorId } from "@/lib/visitor";

/**
 * Called when the quiz is finished. It asks Flagsmith which portfolio design this visitor gets and records the
 * exposure ("this visitor saw design X") in the same call, because this is the moment the design is shown.
 * The employer type and hiring intent are stored as traits on the visitor's identity, so they can be used for Segments.
 */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const limit = allow(`start:${ip}`, 20, 60_000);
  const headers = { "Cache-Control": "no-store" };
  if (!limit.ok) return NextResponse.json({ error: "Slow down.", design: "story", counted: false }, { status: 429, headers });

  const body = (await req.json().catch(() => null)) as { type?: unknown; intent?: unknown } | null;
  if (!isType(body?.type)) return NextResponse.json({ error: "Unknown type." }, { status: 400, headers });

  const visitorId = readVisitorId(req) ?? newVisitorId();
  let design = toDesign(null);
  let counted = false;
  try {
    const flagsmith = getFlagsmith();
    const flag = await flagsmith.getExperimentFlag(DESIGN_FLAG, visitorId, {
      employer_type: body.type,
      hiring_intent: isIntent(body.intent) ? body.intent : "unknown",
    });
    // A built-in default means Flagsmith could not be reached: show the control and count nothing.
    counted = !(flag instanceof DefaultFlag);
    if (counted) design = toDesign(flag.value);
    await flagsmith.flushEvents();
  } catch (e) {
    console.error("[start] failed:", e instanceof Error ? e.message : e);
  }
  const res = NextResponse.json({ design, counted }, { headers });
  persistVisitorId(res, visitorId);
  if (counted) {
    // The public tally only counts visitors the experiment counts.
    persistContext(res, design, body.type);
    await recordTally(design, body.type, "seen", visitorId);
  }
  return res;
}
