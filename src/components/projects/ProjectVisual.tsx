import type { VisualVariant } from "@/types";
import { cn } from "@/lib/utils";

/* Typographic / diagrammatic "visual signatures" for each project.
   They are ILLUSTRATIONS of each project's idea, not screenshots, and say so on the image.
   Replace with real screenshots via project.screenshots when they exist. */

const B = "var(--color-bone)";
const L = "var(--color-signal)";
const G = "var(--color-concrete)";
const LINE = "rgb(245 245 240 / .14)";

function Frame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <>
      <rect width="640" height="400" fill="#0c0c0b" />
      {children}
      <text x="20" y="384" fontSize="9" fill={G} className="font-mono" letterSpacing="1.4">
        {label} · ILLUSTRATIVE, NOT A SCREENSHOT
      </text>
    </>
  );
}

const T = ({ x, y, s = 10, c = G, children, a }: { x: number; y: number; s?: number; c?: string; children: React.ReactNode; a?: "end" | "middle" }) => (
  <text x={x} y={y} fontSize={s} fill={c} className="font-mono" letterSpacing="1" textAnchor={a}>
    {children}
  </text>
);

function Classroom() {
  const tiles = [
    ["CH 01", "Gravitation", 0.82],
    ["CH 02", "Periodic classification", 0.64],
    ["CH 03", "Chemical reactions", 0.4],
    ["CH 04", "Effects of current", 0.18],
    ["CH 05", "Heat", 0],
  ] as const;
  return (
    <Frame label="SAHYADRI SCHOLARS">
      <T x={20} y={34}>STD 10 · SCIENCE &amp; TECHNOLOGY 1</T>
      <g>
        <rect x={540} y={20} width={80} height={22} fill="none" stroke={LINE} />
        <rect x={540} y={20} width={40} height={22} fill={L} />
        <T x={560} y={35} c="#050505" a="middle">EN</T>
        <T x={600} y={35} c={B} a="middle">MR</T>
      </g>
      <rect x={20} y={58} width={330} height={196} fill="none" stroke={LINE} />
      <g className="transition-transform duration-700 group-hover:translate-x-1">
        <path d="M168 128 L168 186 L214 157 Z" fill={L} />
      </g>
      <T x={32} y={242} c={B} s={11}>1.3 Kepler&apos;s laws · 2:40</T>
      <rect x={32} y={248} width={300} height={2} fill={LINE} />
      <rect x={32} y={248} width={120} height={2} fill={L} className="origin-left transition-transform duration-700 group-hover:scale-x-150" />
      {tiles.map(([c, n, p], i) => (
        <g key={c} transform={`translate(370 ${58 + i * 40})`}>
          <rect width={250} height={32} fill="none" stroke={LINE} />
          <T x={10} y={14} s={8}>{c}</T>
          <T x={10} y={26} s={10} c={B}>{n}</T>
          <rect x={180} y={14} width={60} height={3} fill={LINE} />
          <rect x={180} y={14} width={60 * p} height={3} fill={p > 0.6 ? L : B} />
        </g>
      ))}
      <g transform="translate(20 276)">
        <rect width={600} height={76} fill="none" stroke={LINE} />
        <T x={14} y={22} s={9}>QUIZ · 1.3 · Q2 OF 5</T>
        <T x={14} y={44} s={12} c={B}>Which law relates orbital period to distance?</T>
        {["First", "Second", "Third"].map((o, i) => (
          <g key={o} transform={`translate(${14 + i * 120} 54)`}>
            <rect width={110} height={16} fill={i === 2 ? L : "none"} stroke={i === 2 ? L : LINE} />
            <T x={8} y={12} s={9} c={i === 2 ? "#050505" : B}>{o} law</T>
          </g>
        ))}
      </g>
    </Frame>
  );
}

function Signal() {
  const pts = Array.from({ length: 60 }, (_, i) => {
    const spike = i === 18 ? 150 : i === 41 ? 120 : i === 29 ? 70 : 0;
    const y = 240 - (Math.sin(i * 0.7) * 18 + Math.cos(i * 1.9) * 10 + 30 + spike);
    return [30 + i * 10, y] as const;
  });
  return (
    <Frame label="MARKET INTELLIGENCE">
      <T x={20} y={34}>COMPETITOR SIGNALS · LAST 24H</T>
      <T x={620} y={34} a="end" c={L}>● RUN 06:00 IST</T>
      {[["HIGH", 110], ["MED", 165], ["LOW", 215]].map(([l, y]) => (
        <g key={l}>
          <line x1={30} x2={620} y1={y as number} y2={y as number} stroke={LINE} strokeDasharray="3 5" />
          <T x={622} y={(y as number) - 4} a="end" s={8}>{l}</T>
        </g>
      ))}
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={B} strokeWidth={1.2} />
      {[18, 41].map((i) => (
        <g key={i} className="transition-transform duration-500 group-hover:-translate-y-1">
          <circle cx={pts[i][0]} cy={pts[i][1]} r={5} fill={L} />
          <line x1={pts[i][0]} x2={pts[i][0]} y1={pts[i][1] + 8} y2={262} stroke={L} />
        </g>
      ))}
      <g transform="translate(30 280)">
        {[
          ["HIGH", "Pricing change announced", "→ APPROVAL"],
          ["MED", "New product teaser on social", "→ APPROVAL"],
          ["LOW", "Hiring post · 3 roles", "→ LOG"],
        ].map(([r, t, a], i) => (
          <g key={t} transform={`translate(0 ${i * 26})`}>
            <rect width={40} height={16} fill={r === "LOW" ? "none" : L} stroke={r === "LOW" ? LINE : L} />
            <T x={20} y={12} s={8} a="middle" c={r === "LOW" ? B : "#050505"}>{r}</T>
            <T x={54} y={12} s={11} c={B}>{t}</T>
            <T x={590} y={12} s={9} a="end">{a}</T>
          </g>
        ))}
      </g>
    </Frame>
  );
}

function Scanner() {
  const widths = [180, 240, 120, 300, 260, 90, 220, 330, 150, 280, 200, 110];
  return (
    <Frame label="SECURE CODE REVIEW">
      <T x={20} y={34}>auth/login.py · 12 LINES · BANDIT + ESLINT</T>
      {widths.map((w, i) => {
        const flag = i === 3 || i === 7;
        return (
          <g key={i} transform={`translate(20 ${54 + i * 22})`}>
            <T x={18} y={10} s={9} a="end">{String(i + 1).padStart(2, "0")}</T>
            {flag && <rect x={26} y={-3} width={4} height={16} fill={L} />}
            <rect x={40 + (i % 3) * 16} y={2} width={w * 0.8} height={7} fill={flag ? L : "rgb(245 245 240 / .22)"} opacity={flag ? 0.9 : 1} />
          </g>
        );
      })}
      <g transform="translate(372 76)" className="transition-transform duration-700 group-hover:-translate-x-1">
        <rect width={248} height={130} fill="#050505" stroke={L} />
        <T x={14} y={24} c={L} s={9}>B105 · HARDCODED PASSWORD · LINE 04</T>
        <T x={14} y={50} c={B} s={11}>A password is written</T>
        <T x={14} y={66} c={B} s={11}>directly in the source.</T>
        <T x={14} y={92} s={9}>FIX → read it from an</T>
        <T x={14} y={106} s={9}>environment variable</T>
        <T x={234} y={122} s={8} a="end">EXPLAINED BY GEMINI</T>
      </g>
      <g transform="translate(372 226)">
        <rect width={248} height={40} fill="none" stroke={LINE} />
        <T x={14} y={25} c={B} s={10}>RESCAN</T>
        <T x={234} y={25} a="end" s={10} c={L}>2 → 0 OPEN</T>
      </g>
    </Frame>
  );
}

function Tickets() {
  const bins = [3, 5, 4, 7, 9, 12, 15, 22, 30, 38];
  return (
    <Frame label="TICKET CLASSIFICATION">
      <T x={20} y={34}>PREDICTION CONFIDENCE · SAMPLE DISTRIBUTION</T>
      {bins.map((h, i) => {
        const x = 40 + i * 56;
        const auto = i >= 8 || (i === 7 && false);
        const hh = h * 6;
        return (
          <g key={i}>
            <rect x={x} y={300 - hh} width={48} height={hh} fill={i >= 8 ? L : "rgb(245 245 240 / .25)"} className="origin-bottom transition-transform duration-700 group-hover:scale-y-105" style={{ transformBox: "fill-box" }} />
            <T x={x + 24} y={318} s={8} a="middle">{i * 10}</T>
            {auto && null}
          </g>
        );
      })}
      <line x1={40 + 7.5 * 56} x2={40 + 7.5 * 56} y1={60} y2={306} stroke={L} strokeDasharray="4 4" />
      <T x={40 + 7.5 * 56 - 8} y={74} a="end" c={B} s={10}>← BUSINESS EXCEPTION</T>
      <T x={40 + 7.5 * 56 + 8} y={74} c={L} s={10}>AUTO-ROUTE →</T>
      <T x={40 + 7.5 * 56 + 8} y={90} s={9}>THRESHOLD 75%</T>
      <T x={600} y={340} s={8} a="end">CONFIDENCE %</T>
      <line x1={36} x2={604} y1={300} y2={300} stroke={LINE} />
    </Frame>
  );
}

function Storyboard() {
  return (
    <Frame label="AI FILM DIRECTOR">
      <T x={20} y={34}>SCENE 04 · EXT. BHUSHI DAM ROAD · DAY</T>
      {Array.from({ length: 6 }, (_, i) => {
        const x = 20 + (i % 3) * 204, y = 50 + Math.floor(i / 3) * 150;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect width={192} height={108} fill="none" stroke={i === 1 ? L : LINE} />
            <line x1={0} x2={192} y1={70 - (i % 2) * 20} y2={64 - (i % 3) * 8} stroke={LINE} />
            {i % 2 === 0 ? <circle cx={60 + i * 12} cy={40} r={14 - i} fill="none" stroke={B} /> : <rect x={70} y={36} width={22} height={50} fill={B} opacity={0.85} />}
            {i === 1 && <rect x={100} y={50} width={14} height={36} fill={L} />}
            <T x={0} y={124} s={8}>{`SH ${String(i + 1).padStart(2, "0")} · ${["WIDE", "MEDIUM", "CLOSE", "OTS", "INSERT", "WIDE"][i]}`}</T>
          </g>
        );
      })}
      <T x={620} y={34} a="end" c={L}>CONTINUITY: MEERA · YELLOW → RED RAINCOAT</T>
    </Frame>
  );
}

function Inbox() {
  const rows = [
    ["Order · 12 × filter coffee", "APPROVAL"],
    ["Meeting request · Fernhill Cafés", "CALENDAR"],
    ["Payment ₹8,550 · ORD-1043", "APPROVAL"],
    ["New bank details · konkan-farms", "FLAGGED"],
    ["Mandi prices digest", "ARCHIVE"],
  ];
  return (
    <Frame label="BUSINESS AGENT">
      <T x={20} y={34}>INBOX → ACTIONS</T>
      {rows.map(([t, a], i) => (
        <g key={t} transform={`translate(20 ${54 + i * 52})`}>
          <rect width={300} height={40} fill="none" stroke={a === "APPROVAL" ? L : LINE} />
          <T x={12} y={24} s={11} c={B}>{t}</T>
          <path d={`M308 20 C 360 20, 360 20, 400 20`} stroke={a === "APPROVAL" ? L : LINE} fill="none" className={a === "APPROVAL" ? "edge-flow" : undefined} />
          <rect x={404} y={6} width={196} height={28} fill={a === "APPROVAL" ? L : "none"} stroke={a === "APPROVAL" ? L : LINE} />
          <T x={416} y={24} s={9} c={a === "APPROVAL" ? "#050505" : B}>{a === "APPROVAL" ? "NEEDS HUMAN APPROVAL" : a}</T>
        </g>
      ))}
    </Frame>
  );
}

function Query() {
  const bars = [0.62, 0.95, 0.4, 0.33];
  return (
    <Frame label="BI ANALYST">
      <rect x={20} y={20} width={600} height={70} fill="none" stroke={LINE} />
      <T x={34} y={44} c={B} s={12}>&ldquo;Which region grew fastest this quarter?&rdquo;</T>
      <T x={34} y={70} s={10}>SELECT region, SUM(revenue) … GROUP BY region</T>
      <T x={606} y={70} a="end" s={9} c={L}>READ-ONLY ✓</T>
      {bars.map((b, i) => (
        <g key={i}>
          <rect x={60 + i * 140} y={330 - b * 200} width={90} height={b * 200} rx={0} fill={i === 1 ? L : "rgb(245 245 240 / .25)"} className="origin-bottom transition-transform duration-700 group-hover:scale-y-105" style={{ transformBox: "fill-box" }} />
          <T x={105 + i * 140} y={348} s={9} a="middle">{["PUNE", "MUMBAI", "NAGPUR", "NASHIK"][i]}</T>
        </g>
      ))}
      <line x1={40} x2={600} y1={330} y2={330} stroke={LINE} />
    </Frame>
  );
}

function Document() {
  return (
    <Frame label="DOCUMENT INTELLIGENCE">
      <g transform="translate(40 30) rotate(-2)">
        <rect width={250} height={330} fill="#161615" stroke={LINE} />
        <rect x={20} y={20} width={90} height={10} fill={B} />
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} x={20} y={52 + i * 18} width={[180, 120, 200, 150, 90, 210, 170, 140, 190, 110, 160, 200, 80, 130][i]} height={5} fill="rgb(245 245 240 / .2)" />
        ))}
        {[[16, 46, 130, 14], [16, 136, 100, 14], [140, 280, 94, 18]].map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h} fill="none" stroke={L} />
            <rect x={x - 2} y={y - 2} width={5} height={5} fill={L} />
          </g>
        ))}
      </g>
      <g transform="translate(330 60)" className="transition-transform duration-700 group-hover:translate-x-1">
        {[
          ["invoice_number", "INV-2026-0418"],
          ["invoice_date", "14/11/2026"],
          ["total", "48734.00"],
          ["issues", "0"],
        ].map(([k, v], i) => (
          <g key={k} transform={`translate(0 ${i * 54})`}>
            <T x={0} y={0} s={9}>{k}</T>
            <T x={0} y={22} s={15} c={i === 3 ? L : B}>{v}</T>
            <line x1={0} x2={270} y1={34} y2={34} stroke={LINE} />
          </g>
        ))}
        <T x={0} y={250} s={9} c={L}>SCHEMA VALID ✓ · TOTALS CHECKED ✓</T>
      </g>
    </Frame>
  );
}

function Traffic() {
  const boxes = [[250, 250, 70, 46, "CAR"], [340, 200, 40, 28, "2W"], [180, 300, 110, 70, "BUS"], [400, 236, 64, 40, "CAR"], [300, 170, 34, 22, "CAR"]] as const;
  return (
    <Frame label="TRAFFIC MONITORING · CONCEPT">
      <T x={20} y={34}>CAM 03 · JUNCTION · FRAME 04412</T>
      {[-3, -1, 1, 3].map((k) => (
        <line key={k} x1={320 + k * 8} y1={110} x2={320 + k * 130} y2={380} stroke={k === -1 || k === 1 ? "rgb(245 245 240 / .3)" : LINE} strokeDasharray={k === -1 || k === 1 ? "10 10" : undefined} />
      ))}
      <line x1={0} x2={640} y1={110} y2={110} stroke={LINE} />
      {boxes.map(([x, y, w, h, l], i) => (
        <g key={i} className="transition-transform duration-700 group-hover:translate-y-0.5">
          <rect x={x} y={y} width={w} height={h} fill="none" stroke={l === "BUS" ? L : B} />
          <rect x={x} y={y - 14} width={l.length * 8 + 10} height={14} fill={l === "BUS" ? L : B} />
          <T x={x + 5} y={y - 4} s={9} c="#050505">{l}</T>
        </g>
      ))}
      <g transform="translate(540 140)">
        <T x={0} y={0} s={8}>LANE DENSITY</T>
        {[0.3, 0.7, 0.9, 0.4].map((d, i) => (
          <g key={i} transform={`translate(0 ${14 + i * 22})`}>
            <rect width={80} height={10} fill="none" stroke={LINE} />
            <rect width={80 * d} height={10} fill={d > 0.8 ? L : "rgb(245 245 240 / .4)"} />
          </g>
        ))}
      </g>
    </Frame>
  );
}

const MAP: Record<VisualVariant, () => React.JSX.Element> = {
  classroom: Classroom,
  signal: Signal,
  scanner: Scanner,
  tickets: Tickets,
  storyboard: Storyboard,
  inbox: Inbox,
  query: Query,
  document: Document,
  traffic: Traffic,
};

export function ProjectVisual({ variant, className, title }: { variant: VisualVariant; className?: string; title: string }) {
  const V = MAP[variant];
  return (
    <svg viewBox="0 0 640 400" className={cn("block h-auto w-full", className)} role="img" aria-label={`Illustration for ${title} (not a screenshot)`}>
      <V />
    </svg>
  );
}
