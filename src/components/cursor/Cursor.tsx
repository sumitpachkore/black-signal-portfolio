"use client";

import { useEffect, useRef, useState } from "react";
import { useFinePointer, useReducedMotion } from "@/hooks/useMediaQuery";

/* Desktop-only custom cursor: a lime dot + a trailing ring.
   • Never rendered on touch / coarse pointers.
   • pointer-events: none everywhere, so it can never block a control.
   • Contextual states come from data-cursor="label" on any ancestor, plus links/buttons/inputs. */

type Mode = "default" | "link" | "text" | "drag" | "label";

export function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("default");
  const [label, setLabel] = useState("");
  const [visible, setVisible] = useState(false);
  const [down, setDown] = useState(false);

  useEffect(() => {
    if (!fine) return;
    document.documentElement.classList.add("has-cursor");
    const pos = { x: -100, y: -100 };
    const trail = { x: -100, y: -100 };
    let raf = 0;
    let running = false;

    const tick = () => {
      const k = reduced ? 1 : 0.2;
      trail.x += (pos.x - trail.x) * k;
      trail.y += (pos.y - trail.y) * k;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${trail.x}px, ${trail.y}px, 0)`;
      if (Math.abs(pos.x - trail.x) + Math.abs(pos.y - trail.y) > 0.1) raf = requestAnimationFrame(tick);
      else running = false; // stop the loop when idle
    };
    const kick = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      setVisible(true);
      kick();
    };
    const onOver = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      const labelled = t.closest<HTMLElement>("[data-cursor]");
      if (labelled?.dataset.cursor === "drag") {
        setMode("drag");
        setLabel("Drag");
        return;
      }
      if (labelled && labelled.dataset.cursor && !["home"].includes(labelled.dataset.cursor)) {
        setMode("label");
        setLabel(labelled.dataset.cursor);
        return;
      }
      if (t.closest("input, textarea, select, [contenteditable='true']")) {
        setMode("text");
        setLabel("");
        return;
      }
      if (t.closest("a, button, [role='button'], [role='tab'], [role='option'], label, summary")) {
        setMode("link");
        setLabel("");
        return;
      }
      setMode("default");
      setLabel("");
    };
    const onLeave = () => setVisible(false);
    const onDown = () => setDown(true);
    const onUp = () => setDown(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [fine, reduced]);

  if (!fine) return null;

  const ringSize = mode === "label" || mode === "drag" ? 84 : mode === "link" ? 46 : mode === "text" ? 4 : 32;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[300]" style={{ opacity: visible ? 1 : 0, transition: "opacity .3s" }}>
      <div ref={ring} className="absolute left-0 top-0 will-change-transform">
        <div
          className="flex items-center justify-center rounded-full border font-mono text-[0.6875rem] uppercase tracking-[0.14em] transition-[width,height,background-color,border-color,color] duration-300 ease-[cubic-bezier(.16,1,.3,1)]"
          style={{
            width: ringSize,
            height: mode === "text" ? 26 : ringSize,
            borderRadius: mode === "text" ? 1 : 999,
            borderColor: mode === "default" ? "rgb(245 245 240 / .35)" : "#c5ff43",
            backgroundColor: mode === "label" || mode === "drag" ? "#c5ff43" : "transparent",
            color: "#050505",
            transform: `translate(-50%, -50%) scale(${down ? 0.85 : 1})`,
          }}
        >
          {(mode === "label" || mode === "drag") && <span className="font-medium">{label}</span>}
        </div>
      </div>
      <div ref={dot} className="absolute left-0 top-0 will-change-transform">
        <div
          className="h-[6px] w-[6px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal transition-opacity duration-200"
          style={{ opacity: mode === "label" || mode === "drag" || mode === "text" ? 0 : 1 }}
        />
      </div>
    </div>
  );
}
