import { NextResponse } from "next/server";
import { readTally } from "@/lib/tally";

/** The public tally: aggregate counts only, with small groups hidden. Never ids, never cookies. */
export async function GET() {
  return NextResponse.json(await readTally(), { headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30" } });
}
