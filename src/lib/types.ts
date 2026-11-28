/** What a visitor can do on a portfolio. project_opened is the primary metric (it fires early in a visit). */
export const EVENTS = ["project_opened", "contact_clicked", "shortlisted", "passed"] as const;
export type EventName = (typeof EVENTS)[number];
