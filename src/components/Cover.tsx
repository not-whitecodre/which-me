import type { Project } from "@/lib/projects";
import { palette, Phone, SCREENS, type Tone } from "./ScreenArt";

/** Project cover: a soft gradient with two real-looking app screens tilted across it, cropped at the bottom. */
export default function Cover({ project, tone, className = "" }: { project: Project; tone: Tone; className?: string }) {
  const h = project.hue;
  const p = palette(tone, h);
  const screens = SCREENS[project.id] ?? [];
  const bg =
    tone === "neon"
      ? [`hsl(${h} 55% 16%)`, `hsl(${(h + 30) % 360} 60% 7%)`]
      : tone === "light"
        ? [`hsl(${h} 35% 90%)`, `hsl(${h} 30% 82%)`]
        : [`hsl(${h} 42% 88%)`, `hsl(${h} 36% 76%)`];
  const glow = tone === "neon" ? `hsl(${(h + 20) % 360} 95% 60%)` : `hsl(${h} 60% 55%)`;
  const id = `g-${project.id}-${tone}`;
  return (
    <svg viewBox="0 0 200 80" role="img" aria-label={`Cover for ${project.title}`} className={className} preserveAspectRatio="xMidYMin slice">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={bg[0]} />
          <stop offset="1" stopColor={bg[1]} />
        </linearGradient>
      </defs>
      <rect width="200" height="80" fill={`url(#${id})`} />
      <circle cx="30" cy="70" r="46" fill={glow} opacity={tone === "neon" ? 0.22 : 0.28} />
      <circle cx="176" cy="8" r="30" fill={glow} opacity={tone === "neon" ? 0.16 : 0.2} />
      <Phone p={p} x={48} y={14} scale={0.62} rotate={-7}>
        {screens[0]?.(p)}
      </Phone>
      <Phone p={p} x={104} y={8} scale={0.66} rotate={5}>
        {screens[1]?.(p)}
      </Phone>
    </svg>
  );
}
