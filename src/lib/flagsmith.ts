import { DefaultFlag, Flagsmith } from "@flagsmith/nodejs";

/** The flag that decides which portfolio design a visitor sees. Its value is the design name. This is the A/B experiment. */
export const DESIGN_FLAG = "portfolio_design";
export type Design = "story" | "wall";

/** Anything that is not exactly "wall" is the control, so a typo in the dashboard can never break the page. */
export const toDesign = (value: unknown): Design => (String(value ?? "").trim() === "wall" ? "wall" : "story");

type Globals = typeof globalThis & { __flagsmith?: Flagsmith };
const g = globalThis as Globals;

/**
 * One shared client. Experiments only work with remote evaluation, so local evaluation stays off.
 * enableEvents lets the SDK send exposures and conversions. If Flagsmith is unreachable we serve the
 * control design and count nothing (the default flag is detected in /api/start).
 */
export function getFlagsmith(): Flagsmith {
  if (!g.__flagsmith) {
    const key = process.env.FLAGSMITH_SERVER_KEY;
    if (!key) throw new Error("FLAGSMITH_SERVER_KEY is not set");
    g.__flagsmith = new Flagsmith({
      environmentKey: key,
      enableEvents: true,
      defaultFlagHandler: () => new DefaultFlag("story", true),
    });
  }
  return g.__flagsmith;
}
