import { NextRequest, NextResponse } from "next/server";
import { getFlagsmith } from "@/lib/flagsmith";
import { allow } from "@/lib/ratelimit";
import { EVENTS, type EventName } from "@/lib/types";
import { recordTally } from "@/lib/tally";
import { readContext, readVisitorId } from "@/lib/visitor";

/**
 * Tells Flagsmith what the visitor did on the portfolio (the "conversion"). It uses the SAME visitor id as
 * /api/start, which is how Flagsmith links "saw design B" to "opened a project".
 */
export async function POST(req: NextRequest) {
  const visitorId = readVisitorId(req);
  if (!visitorId) return NextResponse.json({ error: "No cookie.", code: "no_cookie" }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const limit = allow(`event:${ip}`, 60, 60_000);
  if (!limit.ok) return NextResponse.json({ error: "Slow down.", code: "rate_limited" }, { status: 429 });

  const body = (await req.json().catch(() => null)) as { event?: string } | null;
  const event = body?.event as EventName | undefined;
  if (!event || !EVENTS.includes(event)) return NextResponse.json({ error: "Unknown event." }, { status: 400 });

  const flagsmith = getFlagsmith();
  flagsmith.trackEvent(event, { identifier: visitorId });
  await flagsmith.flushEvents();
  const ctx = readContext(req);
  if (ctx) await recordTally(ctx.design, ctx.type, event, visitorId);
  return NextResponse.json({ ok: true });
}
