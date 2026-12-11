"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";

/* Opening sequence: black → lime point → line expands → identity → status → reveal.
   • First visit: ~1.5s. Returning visitor (localStorage): ~0.8s. Same session, deep link (#hash) or reduced motion: none.
   • Skippable at any point (button, Esc, Enter, click).
   • Server-rendered with a CSS failsafe, so the site is never blocked if JS fails. */

export const INTRO_DONE = "bs:intro-done";

export function markIntroDone() {
  (window as unknown as { __bsIntroDone?: boolean }).__bsIntroDone = true;
  document.documentElement.removeAttribute("data-hero-pending");
  window.dispatchEvent(new Event(INTRO_DONE));
}

export function introAlreadyDone() {
  return typeof window !== "undefined" && !!(window as unknown as { __bsIntroDone?: boolean }).__bsIntroDone;
}

const STATUS = ["INITIALIZING EXPERIENCE…", "LOADING COMPONENTS…", "SYSTEM READY / 100%"];

export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const statusRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const mode = document.documentElement.getAttribute("data-intro");
    const finish = () => {
      try {
        sessionStorage.setItem("bs-intro", "1");
        localStorage.setItem("bs-intro", "1");
      } catch {}
      setGone(true);
      markIntroDone();
    };
    if (mode === "seen" || mode === "skip" || !root.current) {
      finish();
      return;
    }
    const el = root.current;
    el.style.animation = "none"; // JS is alive: disable the CSS failsafe
    if (statusRef.current) statusRef.current.textContent = STATUS[0];
    if (pctRef.current) pctRef.current.textContent = "000";
    const short = mode === "short";
    const s = short ? 0.3 : 0.55; // first visit ≈1.5s, returning ≈0.8s: brand moment, not a wait
    const counter = { v: 0 };

    const t = gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: finish });
    tl.current = t;
    t.set(el.querySelectorAll("[data-l]"), { opacity: 1 })
      .from("[data-l='dot']", { scale: 0, duration: 0.5 * s, ease: "back.out(3)" })
      .fromTo("[data-l='line']", { scaleX: 0 }, { scaleX: 1, duration: 0.9 * s, ease: "expo.inOut" }, ">-0.1")
      .from("[data-l='brand'] .mask-inner", { yPercent: 110, duration: 0.9 * s }, ">-0.35")
      .from("[data-l='status']", { opacity: 0, y: 8, duration: 0.4 * s }, "<0.1")
      .to(counter, {
        v: 100,
        duration: 1.0 * s,
        ease: "power2.inOut",
        onUpdate: () => {
          // Direct DOM writes: no React re-render per frame during page load.
          const v = Math.round(counter.v);
          if (pctRef.current) pctRef.current.textContent = String(v).padStart(3, "0");
          if (statusRef.current) statusRef.current.textContent = v < 45 ? STATUS[0] : v < 100 ? STATUS[1] : STATUS[2];
        },
      }, "<")
      .to("[data-l='brand'] .mask-inner", { yPercent: -110, duration: 0.6 * s, ease: "expo.in" }, "+=0.15")
      .to("[data-l='status'], [data-l='dot'], [data-l='skip']", { opacity: 0, duration: 0.3 * s }, "<")
      .to("[data-l='line']", { scaleX: 0, transformOrigin: "100% 50%", duration: 0.5 * s, ease: "expo.in" }, "<0.1")
      .to("[data-l='top']", { yPercent: -100, duration: 0.8 * s, ease: "expo.inOut" }, ">-0.05")
      .to("[data-l='bottom']", { yPercent: 100, duration: 0.8 * s, ease: "expo.inOut" }, "<");

    // Reveal the hero slightly before the shutters finish.
    t.call(() => markIntroDone(), [], ">-0.55");

    const skip = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        t.progress(1);
      }
    };
    window.addEventListener("keydown", skip);
    return () => {
      window.removeEventListener("keydown", skip);
      t.kill();
    };
  }, []);

  if (gone) return null;

  return (
    <div
      id="bs-loader"
      ref={root}
      className="fixed inset-0 z-[400] select-none"
      aria-hidden="true"
      onClick={() => tl.current?.progress(1)}
    >
      <div data-l="top" className="absolute inset-x-0 top-0 h-1/2 bg-obsidian" />
      <div data-l="bottom" className="absolute inset-x-0 bottom-0 h-1/2 bg-obsidian" />

      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-[min(80vw,40rem)]">
          <div data-l="brand" className="mask-line absolute bottom-5 left-0 font-display text-[clamp(1.6rem,4.5vw,3rem)] font-medium leading-none tracking-tight text-bone">
            <span className="mask-inner">
              BLACK <span className="text-signal">/</span> SIGNAL<sup className="text-[0.4em]">®</sup>
            </span>
          </div>
          <div data-l="line" className="h-px w-full origin-left bg-bone/70" />
          <span data-l="dot" className="absolute -left-[3px] -top-[3px] h-[7px] w-[7px] rounded-full bg-signal" />
          <div data-l="status" className="label mt-4 flex justify-between">
            <span ref={statusRef} />
            <span ref={pctRef} className="tabular-nums text-signal" />
          </div>
        </div>
      </div>

      <button
        type="button"
        data-l="skip"
        onClick={(e) => {
          e.stopPropagation();
          tl.current?.progress(1);
        }}
        className="label absolute bottom-6 right-6 z-10 px-2 py-2 hover:text-signal md:bottom-8 md:right-10"
      >
        Skip intro →
      </button>
    </div>
  );
}
