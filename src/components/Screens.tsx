import type { Project } from "@/lib/projects";

/** Generated app screens (no image files): three small phone mock-ups per project, seeded by the project's hue. */
export default function Screens({ project, tone, className = "" }: { project: Project; tone: "paper" | "neon"; className?: string }) {
  const h = project.hue;
  const paper = tone === "paper";
  const frame = paper ? "#1f1a14" : "#3a3a44";
  const bg = paper ? "#fbf7ee" : "#14141a";
  const ink = paper ? "#1f1a14" : "#ecebe6";
  const soft = paper ? `hsl(${h} 30% 80%)` : "#26262e";
  const accent = paper ? `hsl(${h} 55% 40%)` : "#c8ff3d";
  const phone = (x: number, children: React.ReactNode) => (
    <g key={x} transform={`translate(${x} 6)`}>
      <rect width="62" height="108" rx="9" fill={bg} stroke={frame} strokeWidth="1.5" />
      <rect x="22" y="5" width="18" height="3" rx="1.5" fill={frame} opacity="0.5" />
      {children}
    </g>
  );
  return (
    <svg viewBox="0 0 200 120" role="img" aria-label={`Screens from ${project.title}`} className={className}>
      {phone(6, <>
        <rect x="8" y="16" width="46" height="9" rx="3" fill={ink} opacity="0.85" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect x="8" y={32 + i * 17} width="46" height="13" rx="3" fill={soft} />
            <rect x="12" y={36 + i * 17} width={20 + ((i * 7) % 14)} height="3" rx="1.5" fill={ink} opacity="0.55" />
            <circle cx="48" cy={38.5 + i * 17} r="2.5" fill={i === 1 ? accent : ink} opacity={i === 1 ? 1 : 0.25} />
          </g>
        ))}
      </>)}
      {phone(69, <>
        <rect x="8" y="16" width="30" height="5" rx="2" fill={ink} opacity="0.6" />
        <rect x="8" y="26" width="46" height="26" rx="4" fill={soft} />
        {[10, 16, 22, 28, 34, 40].map((x, i) => (
          <rect key={x} x={x} y={46 - (6 + ((i * 9) % 17))} width="4" height={6 + ((i * 9) % 17)} rx="1" fill={i === 4 ? accent : ink} opacity={i === 4 ? 1 : 0.35} />
        ))}
        <rect x="8" y="60" width="46" height="8" rx="3" fill={soft} />
        <rect x="8" y="73" width="46" height="8" rx="3" fill={soft} />
        <rect x="8" y="88" width="46" height="12" rx="6" fill={accent} />
      </>)}
      {phone(132, <>
        <circle cx="31" cy="30" r="11" fill={soft} />
        <circle cx="31" cy="30" r="5" fill={accent} />
        <rect x="14" y="48" width="34" height="4" rx="2" fill={ink} opacity="0.7" />
        <rect x="18" y="56" width="26" height="3" rx="1.5" fill={ink} opacity="0.35" />
        <rect x="8" y="68" width="46" height="9" rx="3" fill={soft} />
        <rect x="8" y="81" width="46" height="9" rx="3" fill={soft} />
        <rect x="8" y="94" width="46" height="9" rx="3" fill={soft} />
      </>)}
    </svg>
  );
}
