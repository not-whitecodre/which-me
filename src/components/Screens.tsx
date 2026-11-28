import type { Project } from "@/lib/projects";
import { palette, Phone, SCREENS, type Tone } from "./ScreenArt";

/** Three phone screens from the project, with clear space between them. */
export default function Screens({ project, tone, className = "" }: { project: Project; tone: Tone; className?: string }) {
  const p = palette(tone, project.hue);
  const screens = SCREENS[project.id] ?? [];
  return (
    <svg viewBox="0 0 360 204" role="img" aria-label={`Three screens from ${project.title}`} className={className}>
      {screens.map((s, i) => (
        <Phone key={i} p={p} x={4 + i * 122} y={4}>
          {s(p)}
        </Phone>
      ))}
    </svg>
  );
}
