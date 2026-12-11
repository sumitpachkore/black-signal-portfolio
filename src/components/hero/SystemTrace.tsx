"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { INTRO_DONE, introAlreadyDone } from "@/components/loader/Loader";
import { useFinePointer, useMediaQuery, useReducedMotion } from "@/hooks/useMediaQuery";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";

/* Hero visual: one engineered system, three real routes through it (simplified from my builds).
   A signal travels the active route; the cursor wakes nearby components; any component can be opened.
   Illustrative only: no live calls, example values. */

type NodeId = "input" | "tools" | "rules" | "model" | "store" | "check" | "human" | "out";

const NODES: Record<NodeId, { label: string; kind: string; about: string }> = {
  input: { label: "Input", kind: "i/o", about: "Whatever starts a run: a ticket, a schedule, a code change. It is validated and size-limited before anything else sees it." },
  tools: { label: "Tools · APIs", kind: "tool", about: "Live data the agent fetches through APIs, such as search and news. A failed call is retried or skipped, never made up." },
  rules: { label: "Rules", kind: "rules", about: "Deterministic checks like static analysers and keyword rules. When a rule can decide, it decides; the model doesn't overrule it." },
  model: { label: "Model", kind: "model", about: "An LLM or a trained classifier. It returns structured output (JSON) with a label or confidence, so the next step can check it." },
  store: { label: "Data store", kind: "store", about: "Runs, findings and history are written down, so results can be audited and compared over time." },
  check: { label: "Confidence", kind: "gate", about: "The gate. Confident, valid results continue on their own; everything else goes to a person." },
  human: { label: "Human", kind: "review", about: "A reviewer approves, rejects or relabels. Those decisions are fed back to improve the system." },
  out: { label: "Action", kind: "i/o", about: "The result: route the ticket, send the alert, publish the report." },
};

const LAYOUT = {
  desktop: {
    w: 800, h: 186, nw: 112, nh: 40,
    at: { input: [64, 93], tools: [222, 26], rules: [222, 160], model: [384, 93], store: [546, 160], check: [546, 93], human: [708, 26], out: [736, 93] },
  },
  mobile: {
    w: 360, h: 330, nw: 96, nh: 36,
    at: { input: [180, 24], tools: [56, 96], rules: [304, 96], model: [180, 162], check: [180, 236], human: [56, 236], store: [304, 236], out: [180, 306] },
  },
} as const;

const EDGES: [NodeId, NodeId][] = [
  ["input", "tools"], ["input", "rules"], ["input", "model"], ["tools", "model"], ["rules", "model"],
  ["model", "check"], ["model", "store"], ["check", "human"], ["check", "out"], ["human", "out"], ["store", "out"],
];

const SCENARIOS: { id: string; chip: string; project: string; hops: { node: NodeId; text: string }[] }[] = [
  {
    id: "news",
    chip: "Competitor news",
    project: "Market Intelligence",
    hops: [
      { node: "input", text: "The daily schedule starts a run at 08:00" },
      { node: "tools", text: "Search and news APIs return 9 signals" },
      { node: "model", text: "Summarised, then labelled as JSON: risk High" },
      { node: "check", text: "High risk, so it needs approval" },
      { node: "human", text: "A reviewer approves it by email" },
      { node: "out", text: "Alert sent to stakeholders" },
    ],
  },
  {
    id: "ticket",
    chip: "Support ticket",
    project: "Ticket classification · IPABOTS",
    hops: [
      { node: "input", text: "“I was charged twice this month.”" },
      { node: "model", text: "Classifier: Billing, 82% confident" },
      { node: "check", text: "82% is above the 75% threshold" },
      { node: "out", text: "Routed to the billing queue automatically" },
    ],
  },
  {
    id: "code",
    chip: "Code change",
    project: "Secure Code Review",
    hops: [
      { node: "input", text: "A Python file is submitted for review" },
      { node: "rules", text: "Bandit finds 3 issues" },
      { node: "model", text: "The model explains each finding and suggests a fix" },
      { node: "store", text: "Saved to scan history" },
      { node: "out", text: "Report shown; a rescan verifies the fix" },
    ],
  },
];

const DWELL = 1100, TRAVEL = 620, END = 2200;

export function SystemTrace() {
  const desktop = useMediaQuery("(min-width: 768px)", true);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const L = desktop ? LAYOUT.desktop : LAYOUT.mobile;

  const [s, setS] = useState(0);
  const [hop, setHop] = useState(0);
  const [sel, setSel] = useState<NodeId | null>(null);
  const [started, setStarted] = useState(false);
  const pinned = useRef(false);
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const halos = useRef<Partial<Record<NodeId, SVGRectElement | null>>>({});

  const scenario = SCENARIOS[s];
  const hops = scenario.hops;
  // Clamp: never index past the active scenario, even for the one render where `hop` still belongs to the previous one.
  const shown = reduced ? hops.length - 1 : Math.min(hop, hops.length - 1);

  // Wait for the loader to hand over before the first run.
  useEffect(() => {
    if (introAlreadyDone()) setStarted(true);
    else {
      const go = () => setStarted(true);
      window.addEventListener(INTRO_DONE, go, { once: true });
      return () => window.removeEventListener(INTRO_DONE, go);
    }
  }, []);

  /* The signal: dwell at a component, travel the edge, repeat; pauses off-screen or while a component is open. */
  useEffect(() => {
    setHop(0);
    if (!started || reduced || sel) return;
    const el = dot.current;
    const P = L.at;
    const place = (x: number, y: number) => {
      el?.setAttribute("cx", String(x));
      el?.setAttribute("cy", String(y));
    };
    let h = 0, phase: "dwell" | "travel" = "dwell", t0 = performance.now(), raf = 0, visible = true;
    place(...(P[hops[0].node] as [number, number]));
    const tick = (now: number) => {
      const dt = now - t0;
      if (phase === "dwell") {
        const last = h === hops.length - 1;
        if (dt >= (last ? END : DWELL)) {
          if (last) {
            if (!pinned.current) {
              setHop(0);
              setS((x) => (x + 1) % SCENARIOS.length);
              return; // effect re-runs for the next scenario
            }
            h = 0;
            setHop(0);
            place(...(P[hops[0].node] as [number, number]));
          } else phase = "travel";
          t0 = now;
        }
      } else {
        const k = Math.min(1, dt / TRAVEL);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        const [ax, ay] = P[hops[h].node];
        const [bx, by] = P[hops[h + 1].node];
        place(ax + (bx - ax) * e, ay + (by - ay) * e);
        if (k >= 1) {
          h++;
          setHop(h);
          phase = "dwell";
          t0 = now;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        t0 = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    if (wrap.current) io.observe(wrap.current);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [s, sel, started, reduced, L, hops]);

  /* Cursor proximity: components near the pointer light up (fine pointers only). */
  useEffect(() => {
    const el = wrap.current;
    if (!el || !fine || reduced) return;
    let raf = 0, x = -1e4, y = -1e4;
    const paint = () => {
      raf = 0;
      for (const id of Object.keys(L.at) as NodeId[]) {
        const [nx, ny] = L.at[id];
        const d = Math.hypot(x - nx, y - ny);
        halos.current[id]?.setAttribute("opacity", Math.max(0, 1 - d / 170).toFixed(2));
      }
    };
    const move = (e: PointerEvent) => {
      const r = svg.current?.getBoundingClientRect();
      if (!r) return;
      x = ((e.clientX - r.left) / r.width) * L.w;
      y = ((e.clientY - r.top) / r.height) * L.h;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const leave = () => {
      x = y = -1e4;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [fine, reduced, L]);

  const visited = useMemo(() => new Set(hops.slice(0, shown + 1).map((h) => h.node)), [hops, shown]);
  const litEdges = useMemo(() => {
    const set = new Set<string>();
    for (let i = 0; i < shown; i++) set.add(`${hops[i].node}>${hops[i + 1].node}`);
    return set;
  }, [hops, shown]);
  const current = hops[shown].node;

  const pickScenario = (i: number) => {
    pinned.current = true;
    setSel(null);
    setHop(0);
    setS(i);
    blip();
  };
  const toggle = (id: NodeId) => {
    setSel((v) => (v === id ? null : id));
    blip();
  };

  return (
    <div ref={wrap} className="border border-line bg-coal/50">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-3 py-2.5 md:px-4">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Choose an input">
          <span className="label mr-1">Input:</span>
          {SCENARIOS.map((sc, i) => (
            <button
              key={sc.id}
              type="button"
              aria-pressed={i === s}
              onClick={() => pickScenario(i)}
              className={cn("chip hover:text-bone", i === s && "border-signal text-signal")}
            >
              {sc.chip}
            </button>
          ))}
        </div>
        <span className="label">Illustrative</span>
      </div>

      <svg
        ref={svg}
        viewBox={`0 0 ${L.w} ${L.h}`}
        className="block h-auto w-full px-2 py-3 md:px-3 md:py-2"
        role="group"
        aria-label="Diagram of an AI system. Each component is a button that explains its role."
        data-cursor="Inspect"
      >
        {EDGES.map(([a, b]) => {
          const on = litEdges.has(`${a}>${b}`);
          const [x1, y1] = L.at[a];
          const [x2, y2] = L.at[b];
          return (
            <line
              key={`${a}${b}`}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={on ? "var(--color-signal)" : "var(--color-line-strong)"}
              strokeWidth={on ? 1.6 : 1}
              strokeDasharray={on ? undefined : "3 5"}
              style={{ transition: "stroke .4s" }}
            />
          );
        })}

        {!reduced && <circle ref={dot} r={desktop ? 5 : 6} fill="var(--color-signal)" style={{ filter: "drop-shadow(0 0 6px rgb(197 255 67 / .9))" }} cx={L.at.input[0]} cy={L.at.input[1]} />}

        {(Object.keys(NODES) as NodeId[]).map((id) => {
          const n = NODES[id];
          const [cx, cy] = L.at[id];
          const x = cx - L.nw / 2, y = cy - L.nh / 2;
          const isCur = id === current && !sel;
          const isSel = id === sel;
          const on = visited.has(id);
          const fill = isCur || isSel ? "var(--color-signal)" : "var(--color-obsidian)";
          const stroke = isCur || isSel ? "var(--color-signal)" : on ? "var(--color-bone)" : "var(--color-line-strong)";
          const ink = isCur || isSel ? "#050505" : on ? "var(--color-bone)" : "var(--color-ash)";
          const shape =
            id === "check" ? (
              <path d={`M ${x + 10} ${y} H ${x + L.nw - 10} L ${x + L.nw} ${cy} L ${x + L.nw - 10} ${y + L.nh} H ${x + 10} L ${x} ${cy} Z`} fill={fill} stroke={stroke} style={{ transition: "fill .35s, stroke .35s" }} />
            ) : (
              <rect x={x} y={y} width={L.nw} height={L.nh} rx={id === "store" ? 12 : 0} fill={fill} stroke={stroke} strokeDasharray={id === "human" ? "5 3" : undefined} style={{ transition: "fill .35s, stroke .35s" }} />
            );
          return (
            <g
              key={id}
              role="button"
              tabIndex={0}
              aria-pressed={isSel}
              aria-label={`${n.label}. ${n.about}`}
              onClick={() => toggle(id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggle(id);
                }
              }}
              className="cursor-pointer outline-none [&:focus-visible>.ring]:opacity-100"
            >
              <rect
                ref={(el) => {
                  halos.current[id] = el;
                }}
                x={x - 7} y={y - 7} width={L.nw + 14} height={L.nh + 14}
                fill="rgb(197 255 67 / 0.07)" stroke="rgb(197 255 67 / 0.45)" opacity={0}
                style={{ transition: "opacity .25s" }}
              />
              <rect className="ring opacity-0" x={x - 5} y={y - 5} width={L.nw + 10} height={L.nh + 10} fill="none" stroke="var(--color-signal)" strokeDasharray="3 3" />
              {shape}
              <text aria-hidden x={x + 12} y={y + (desktop ? 15 : 13)} fontSize={desktop ? 8.5 : 9} className="font-mono uppercase" letterSpacing="0.8" fill={isCur || isSel ? "#050505" : "var(--color-concrete)"}>
                {n.kind}
              </text>
              <text aria-hidden x={x + 12} y={y + (desktop ? 32 : 29)} fontSize={desktop ? 13 : 13.5} fontWeight={500} className="font-sans" fill={ink}>
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="min-h-[4.75rem] border-t border-line px-3 py-3 md:px-4">
        {sel ? (
          <div aria-live="polite" className="flex items-start justify-between gap-4">
            <div>
              <p className="label text-signal">
                {NODES[sel].kind} · {NODES[sel].label}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-bone">{NODES[sel].about}</p>
            </div>
            <button type="button" onClick={() => setSel(null)} className="shrink-0 p-1.5 text-concrete hover:text-bone" aria-label="Close and resume">
              <X size={16} aria-hidden />
            </button>
          </div>
        ) : reduced ? (
          <>
            <p className="label">Simplified from {scenario.project}</p>
            <ol className="mt-1.5 space-y-0.5 text-sm text-ash">
              {hops.map((h, i) => (
                <li key={i}>
                  <span className="font-mono text-[0.75rem] text-signal">{String(i + 1).padStart(2, "0")}</span> {h.text}
                </li>
              ))}
            </ol>
          </>
        ) : (
          <>
            <p className="label">
              Simplified from {scenario.project} <span className="text-concrete">· click any component</span>
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-bone">
              <span className="mr-2 font-mono text-[0.75rem] tabular-nums text-signal">
                {String(shown + 1).padStart(2, "0")}/{String(hops.length).padStart(2, "0")}
              </span>
              {hops[shown].text}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
