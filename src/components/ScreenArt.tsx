import type { ReactNode } from "react";

/**
 * Generated app screens: small, believable phone UIs (status bar, titles, real labels, list rows, chat bubbles,
 * toggles) drawn in SVG, so there are no image files and no licences. One palette per tone.
 */
export type Tone = "paper" | "neon" | "light";
export type Pal = { bg: string; ink: string; soft: string; acc: string; accInk: string; muted: string; line: string; frame: string };

export const palette = (tone: Tone, hue: number): Pal =>
  tone === "paper"
    ? { bg: "#fffdf8", ink: "#1f1a14", soft: `hsl(${hue} 30% 92%)`, acc: `hsl(${hue} 55% 38%)`, accInk: "#fffdf8", muted: "#8b8070", line: "#e4dccd", frame: "#1f1a14" }
    : tone === "light"
      ? { bg: "#ffffff", ink: "#0b0b0f", soft: "#f1f0ea", acc: "#c8ff3d", accInk: "#0b0b0f", muted: "#78776f", line: "#e4e3dc", frame: "#0b0b0f" }
      : { bg: "#111116", ink: "#ecebe6", soft: "#1d1d25", acc: "#c8ff3d", accInk: "#0b0b0f", muted: "#7c7c88", line: "#2a2a33", frame: "#3a3a46" };

const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

function Txt({ x, y, s = 6, w = 400, fill, anchor = "start", children }: { x: number; y: number; s?: number; w?: number; fill: string; anchor?: "start" | "middle" | "end"; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={s} fontWeight={w} fill={fill} textAnchor={anchor} style={{ fontFamily: FONT }}>
      {children}
    </text>
  );
}

/** Status bar and app bar. */
const top = (p: Pal, title: string) => (
  <g>
    <Txt x={9} y={11} s={5} w={600} fill={p.ink}>9:41</Txt>
    <rect x={76} y={7} width={11} height={5} rx={1.5} fill="none" stroke={p.ink} strokeWidth={0.7} />
    <rect x={77} y={8} width={7} height={3} rx={0.8} fill={p.ink} />
    <circle cx={71} cy={9.5} r={1.4} fill={p.ink} />
    <Txt x={8} y={30} s={9} w={700} fill={p.ink}>{title}</Txt>
  </g>
);
const row = (p: Pal, y: number, title: string, sub: string, right?: string, hot = false) => (
  <g key={`${y}${title}`}>
    <rect x={6} y={y} width={88} height={24} rx={6} fill={p.soft} />
    <Txt x={12} y={y + 10} s={6.2} w={600} fill={p.ink}>{title}</Txt>
    <Txt x={12} y={y + 18} s={4.8} fill={p.muted}>{sub}</Txt>
    {right && (
      <>
        {hot && <rect x={74} y={y + 7} width={14} height={9} rx={4.5} fill={p.acc} />}
        <Txt x={hot ? 81 : 88} y={y + 14} s={5.2} w={700} fill={hot ? p.accInk : p.ink} anchor={hot ? "middle" : "end"}>{right}</Txt>
      </>
    )}
  </g>
);
const chip = (p: Pal, x: number, y: number, w: number, label: string, on = false) => (
  <g key={`${x}${y}${label}`}>
    <rect x={x} y={y} width={w} height={13} rx={6.5} fill={on ? p.acc : p.soft} />
    <Txt x={x + w / 2} y={y + 8.6} s={5.2} w={on ? 700 : 500} fill={on ? p.accInk : p.ink} anchor="middle">{label}</Txt>
  </g>
);
const btn = (p: Pal, y: number, label: string) => (
  <g>
    <rect x={6} y={y} width={88} height={17} rx={8.5} fill={p.acc} />
    <Txt x={50} y={y + 11} s={6.5} w={700} fill={p.accInk} anchor="middle">{label}</Txt>
  </g>
);
const bubble = (p: Pal, y: number, w: number, lines: string[], mine: boolean) => {
  const h = 8 + lines.length * 8;
  const x = mine ? 94 - w : 6;
  return (
    <g key={y}>
      <rect x={x} y={y} width={w} height={h} rx={7} fill={mine ? p.acc : p.soft} />
      {lines.map((l, i) => (
        <Txt key={i} x={x + 6} y={y + 11 + i * 8} s={5.4} w={mine ? 600 : 400} fill={mine ? p.accInk : p.ink}>{l}</Txt>
      ))}
    </g>
  );
};
const toggle = (p: Pal, x: number, y: number, on: boolean) => (
  <g key={`${x}${y}`}>
    <rect x={x} y={y} width={16} height={9} rx={4.5} fill={on ? p.acc : p.line} />
    <circle cx={on ? x + 11.5 : x + 4.5} cy={y + 4.5} r={3.3} fill={on ? p.accInk : p.bg} />
  </g>
);

export const SCREENS: Record<string, ((p: Pal) => ReactNode)[]> = {
  "queue-less": [
    (p) => (
      <g>
        {top(p, "How urgent is it?")}
        {row(p, 42, "It can wait", "Next free slot this week", "○")}
        {row(p, 72, "Today, please", "A nurse reviews it first", "●", true)}
        {row(p, 102, "Urgent", "Walk in now, we will call ahead")}
        <Txt x={8} y={142} s={5} fill={p.muted}>Takes one tap. Nothing is stored.</Txt>
        {btn(p, 164, "Continue")}
      </g>
    ),
    (p) => (
      <g>
        {top(p, "Pick a time")}
        {chip(p, 6, 40, 20, "Mon")}
        {chip(p, 29, 40, 20, "Tue", true)}
        {chip(p, 52, 40, 20, "Wed")}
        {chip(p, 75, 40, 19, "Thu")}
        {["09:00", "09:20", "09:40", "10:00", "10:20", "10:40", "11:00", "11:20"].map((t, i) =>
          chip(p, 6 + (i % 2) * 45, 64 + Math.floor(i / 2) * 19, 43, t, i === 5),
        )}
        {btn(p, 164, "Confirm 10:40")}
      </g>
    ),
    (p) => (
      <g>
        {top(p, "You are booked")}
        <rect x={6} y={42} width={88} height={64} rx={9} fill={p.soft} />
        <Txt x={14} y={58} s={5} fill={p.muted}>TUESDAY</Txt>
        <Txt x={14} y={78} s={17} w={700} fill={p.ink}>10:40</Txt>
        <Txt x={14} y={92} s={5.4} fill={p.ink}>Clinic, room 2</Txt>
        <Txt x={14} y={100} s={4.8} fill={p.muted}>Queue position: 3</Txt>
        <Txt x={8} y={128} s={6} w={600} fill={p.ink}>SMS reminder</Txt>
        {toggle(p, 76, 120, true)}
        <Txt x={8} y={146} s={4.8} fill={p.muted}>We text you 30 minutes before.</Txt>
        {btn(p, 164, "Add to calendar")}
      </g>
    ),
  ],
  stockroom: [
    (p) => (
      <g>
        {top(p, "Stock today")}
        {row(p, 42, "Tomatoes", "Basket, mixed", "24")}
        {row(p, 70, "Onions", "Bag, 50 kg", "9")}
        {row(p, 98, "Pepper", "Basket, hot", "3 low", true)}
        {row(p, 126, "Garri", "Bag, 25 kg", "14")}
        {btn(p, 164, "Record a sale")}
      </g>
    ),
    (p) => (
      <g>
        {top(p, "New sale")}
        {chip(p, 6, 40, 36, "Tomatoes", true)}
        {chip(p, 45, 40, 24, "Onions")}
        {chip(p, 72, 40, 22, "Pepper")}
        <Txt x={8} y={76} s={5.4} fill={p.muted}>Quantity</Txt>
        <rect x={6} y={82} width={88} height={26} rx={8} fill={p.soft} />
        <Txt x={20} y={100} s={13} w={700} fill={p.ink} anchor="middle">−</Txt>
        <Txt x={50} y={102} s={15} w={700} fill={p.ink} anchor="middle">4</Txt>
        <Txt x={80} y={100} s={13} w={700} fill={p.ink} anchor="middle">+</Txt>
        <Txt x={8} y={128} s={5.4} fill={p.muted}>Total</Txt>
        <Txt x={8} y={142} s={9} w={700} fill={p.ink}>₦ 38,000</Txt>
        {btn(p, 164, "Save sale")}
      </g>
    ),
    (p) => (
      <g>
        {top(p, "Sync")}
        <rect x={6} y={40} width={88} height={22} rx={6} fill={p.acc} />
        <Txt x={12} y={53} s={6} w={700} fill={p.accInk}>Offline · 4 sales waiting</Txt>
        <Txt x={8} y={80} s={5.4} w={700} fill={p.ink}>Change log</Txt>
        {["10:12  Sold 4 tomatoes", "10:31  Sold 2 onions", "11:05  Stock +10 garri", "11:20  Sold 1 pepper"].map((l, i) => (
          <g key={l}>
            <circle cx={11} cy={92 + i * 15} r={2} fill={p.acc} />
            <Txt x={17} y={94 + i * 15} s={5.4} fill={p.ink}>{l}</Txt>
          </g>
        ))}
        {btn(p, 164, "Sync now")}
      </g>
    ),
  ],
  farmlink: [
    (p) => (
      <g>
        {top(p, "FarmLink")}
        {bubble(p, 40, 60, ["tomato price", "Ilorin?"], true)}
        {bubble(p, 72, 74, ["₦38,000 per", "basket", "Verified 2 h ago"], false)}
        {bubble(p, 112, 52, ["and Ogbomosho?"], true)}
        {bubble(p, 134, 74, ["₦36,500 per", "basket"], false)}
        <rect x={6} y={170} width={88} height={14} rx={7} fill={p.soft} />
        <Txt x={12} y={179} s={5} fill={p.muted}>Type a message</Txt>
      </g>
    ),
    (p) => (
      <g>
        {top(p, "Price board")}
        {row(p, 42, "Ilorin", "Tomato, basket", "38,000")}
        {row(p, 70, "Ogbomosho", "Tomato, basket", "36,500", true)}
        {row(p, 98, "Ibadan", "Tomato, basket", "41,000")}
        {row(p, 126, "Lagos", "Tomato, basket", "46,500")}
        <Txt x={8} y={170} s={4.8} fill={p.muted}>Updated by farmers, checked by buyers</Txt>
      </g>
    ),
    (p) => (
      <g>
        {top(p, "Buyer: Ade")}
        {bubble(p, 40, 70, ["I have 20", "baskets ready"], false)}
        {bubble(p, 68, 62, ["₦36,500 each?"], true)}
        {bubble(p, 90, 74, ["Deal. Pickup", "tomorrow, 7 am"], false)}
        {bubble(p, 124, 38, ["Done ✓"], true)}
        {btn(p, 164, "Share my prices")}
      </g>
    ),
  ],
  "pidgin-pad": [
    (p) => (
      <g>
        {top(p, "Lecture notes")}
        {["Photosynthesis converts", "light energy into chemical", "energy stored in glucose.", "", "Occurs in the chloroplast,", "mainly in the leaf."].map((l, i) => (
          <Txt key={i} x={8} y={46 + i * 10} s={6} fill={p.ink}>{l}</Txt>
        ))}
        <rect x={6} y={118} width={42} height={14} rx={7} fill={p.soft} />
        <Txt x={27} y={127} s={5.2} w={600} fill={p.ink} anchor="middle">Simple English</Txt>
        <rect x={52} y={118} width={42} height={14} rx={7} fill={p.acc} />
        <Txt x={73} y={127} s={5.2} w={700} fill={p.accInk} anchor="middle">Pidgin</Txt>
        {btn(p, 164, "Rephrase")}
      </g>
    ),
    (p) => (
      <g>
        {top(p, "In Pidgin")}
        <rect x={6} y={40} width={88} height={78} rx={8} fill={p.soft} />
        {["Plant dey use sunlight", "take make food for", "inside. The food na", "sugar wey dem keep for", "the leaf, for one small", "place wey dem dey call", "chloroplast."].map((l, i) => (
          <Txt key={i} x={12} y={54 + i * 9.5} s={5.8} fill={p.ink}>{l}</Txt>
        ))}
        <Txt x={8} y={134} s={4.8} fill={p.muted}>No new facts added.</Txt>
        {btn(p, 164, "Save to notes")}
      </g>
    ),
    (p) => (
      <g>
        {top(p, "All notes")}
        {row(p, 42, "Photosynthesis", "Biology · today", "✓")}
        {row(p, 70, "Ohm's law", "Physics · yesterday", "✓")}
        {row(p, 98, "Supply and demand", "Economics · Mon", "new", true)}
        {row(p, 126, "Binary search", "CSC · last week", "✓")}
      </g>
    ),
  ],
  flagged: [
    (p) => (
      <g>
        {top(p, "Features")}
        {[["New signup form", true], ["Dark mode", false], ["Shorter quiz", true], ["Referral banner", false]].map(([t, on], i) => (
          <g key={String(t)}>
            <rect x={6} y={42 + i * 28} width={88} height={24} rx={6} fill={p.soft} />
            <Txt x={12} y={57 + i * 28} s={6.2} w={600} fill={p.ink}>{String(t)}</Txt>
            {toggle(p, 74, 49.5 + i * 28, on as boolean)}
          </g>
        ))}
        {btn(p, 164, "New feature")}
      </g>
    ),
    (p) => (
      <g>
        {top(p, "Shorter quiz")}
        <rect x={6} y={40} width={88} height={64} rx={8} fill={p.soft} />
        <Txt x={12} y={52} s={5} fill={p.muted}>COMPLETIONS</Txt>
        <rect x={14} y={60} width={26} height={36} rx={3} fill={p.muted} opacity={0.5} />
        <rect x={52} y={52} width={26} height={44} rx={3} fill={p.acc} />
        <Txt x={27} y={103} s={5} fill={p.muted} anchor="middle">A</Txt>
        <Txt x={65} y={103} s={5} fill={p.muted} anchor="middle">B</Txt>
        <rect x={6} y={116} width={88} height={22} rx={6} fill={p.soft} />
        <Txt x={12} y={130} s={5.8} w={600} fill={p.ink}>Not enough data yet</Txt>
        <Txt x={8} y={152} s={4.8} fill={p.muted}>We will name a winner once the range</Txt>
        <Txt x={8} y={159} s={4.8} fill={p.muted}>excludes zero.</Txt>
      </g>
    ),
    (p) => (
      <g>
        {top(p, "Set up in 3 min")}
        {[["Name your feature", true], ["Pick who sees it", true], ["Choose one metric", false]].map(([t, on], i) => (
          <g key={String(t)}>
            <circle cx={14} cy={52 + i * 28} r={6} fill={on ? p.acc : p.soft} />
            <Txt x={14} y={54.5 + i * 28} s={6.5} w={700} fill={on ? p.accInk : p.muted} anchor="middle">{on ? "✓" : String(i + 1)}</Txt>
            <Txt x={26} y={54 + i * 28} s={6.4} w={on ? 400 : 700} fill={p.ink}>{String(t)}</Txt>
          </g>
        ))}
        {btn(p, 164, "Start experiment")}
      </g>
    ),
  ],
};

export function Phone({ p, x = 0, y = 0, scale = 1, rotate = 0, children }: { p: Pal; x?: number; y?: number; scale?: number; rotate?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate} 50 98) scale(${scale})`}>
      <rect width={100} height={196} rx={14} fill={p.bg} stroke={p.frame} strokeWidth={2.2} />
      <rect x={36} y={3} width={28} height={4.5} rx={2.2} fill={p.frame} opacity={0.7} />
      {children}
    </g>
  );
}
