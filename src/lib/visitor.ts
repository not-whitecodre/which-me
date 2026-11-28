import type { NextRequest, NextResponse } from "next/server";
import { isType, type EmployerType } from "./quiz.ts";

/**
 * Flagsmith decides which version a visitor sees from their identifier.
 * The same id must be used every time, so we create it once and keep it in a cookie.
 * (A fresh id per request would silently reshuffle everyone and ruin the results.)
 */
export const VISITOR_COOKIE = "wm_vid";

const YEAR = 60 * 60 * 24 * 365;

export function readVisitorId(req: NextRequest): string | undefined {
  const id = req.cookies.get(VISITOR_COOKIE)?.value;
  return id && /^[A-Za-z0-9_-]{8,64}$/.test(id) ? id : undefined;
}

export function newVisitorId(): string {
  return `v_${crypto.randomUUID()}`;
}

const base = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: YEAR,
});

export function persistVisitorId(res: NextResponse, id: string) {
  res.cookies.set(VISITOR_COOKIE, id, base());
}


/**
 * Which design and employer type this visitor was given, set by the server when the design is chosen.
 * Events read it, so the public tally can never be pushed around by what a browser claims.
 */
export const CONTEXT_COOKIE = "wm_ctx";

export function persistContext(res: NextResponse, design: string, type: string) {
  res.cookies.set(CONTEXT_COOKIE, `${design}.${type}`, base());
}

export function readContext(req: NextRequest): { design: "story" | "wall"; type: EmployerType } | undefined {
  const [design, type] = (req.cookies.get(CONTEXT_COOKIE)?.value ?? "").split(".");
  return (design === "story" || design === "wall") && isType(type) ? { design, type } : undefined;
}
