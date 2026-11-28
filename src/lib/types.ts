/** Events a visitor can cause once they are looking at a portfolio. project_opened is the primary metric. */
export const EVENTS = ["project_opened", "contact_clicked"] as const;
export type EventName = (typeof EVENTS)[number];
