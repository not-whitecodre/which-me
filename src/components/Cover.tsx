import type { Project } from "@/lib/projects";

/** Generated cover art (no image files, no licences): a small seeded composition per project. */
function rng(seed: string) {
  let a = 0;
  for (let i = 0; i < seed.length; i++) a = (Math.imul(31, a) + seed.charCodeAt(i)) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function Cover({ project, tone, className = "" }: { project: Project; tone: "paper" | "neon"; className?: string }) {
  const r = rng(project.id);
  const h = project.hue;
  const paper = tone === "paper";
  const bg = paper ? `hsl(${h} 38% 86%)` : `hsl(${h} 50% 11%)`;
  const fill = (alpha: number) => (paper ? `hsl(${h} 50% 42% / ${alpha})` : `hsl(${(h + 20) % 360} 95% 62% / ${alpha})`);
  const line = paper ? "#1f1a14" : "#c8ff3d";
  const shapes = Array.from({ length: 5 }, (_, i) => ({
    cx: 20 + r() * 160,
    cy: 15 + r() * 90,
    s: 14 + r() * 38,
    kind: i % 3,
    rot: r() * 60 - 30,
  }));
  return (
    <svg viewBox="0 0 200 120" role="img" aria-label={`Cover art for ${project.title}`} className={className} preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="120" fill={bg} />
      {shapes.map((s, i) =>
        s.kind === 0 ? (
          <circle key={i} cx={s.cx} cy={s.cy} r={s.s} fill={fill(0.75 - i * 0.1)} />
        ) : s.kind === 1 ? (
          <rect key={i} x={s.cx - s.s} y={s.cy - s.s / 2} width={s.s * 2} height={s.s} rx="3" fill={fill(0.7 - i * 0.08)} transform={`rotate(${s.rot} ${s.cx} ${s.cy})`} />
        ) : (
          <path key={i} d={`M${s.cx - s.s} ${s.cy + s.s / 2} Q ${s.cx} ${s.cy - s.s} ${s.cx + s.s} ${s.cy + s.s / 2}`} fill="none" stroke={line} strokeWidth="2.5" strokeLinecap="round" />
        ),
      )}
      <circle cx={20 + r() * 40} cy={20 + r() * 20} r="3" fill={line} />
    </svg>
  );
}
