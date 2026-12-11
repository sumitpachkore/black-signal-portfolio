"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { INTRO_DONE, introAlreadyDone } from "@/components/loader/Loader";
import { profile } from "@/data/profile";
import { scrollToId } from "@/lib/utils";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { SystemTrace } from "@/components/hero/SystemTrace";

/* Headline layouts: desktop has 3 lines, mobile 4. Both are aria-hidden; the h1 carries the sentence once. */
const DESKTOP = [
  { text: "I DON'T JUST USE", indent: "" },
  { text: "INTELLIGENCE.", indent: "" },
  { text: "I BUILD IT.", indent: "md:pl-[34%]" },
];
const MOBILE = ["I DON'T", "JUST USE", "INTELLIGENCE.", "I BUILD IT."];

function Line({ text, reactive }: { text: string; reactive?: boolean }) {
  // Split into characters so the desktop headline can react to the cursor.
  return (
    <span className="mask-line hero-reveal">
      <span className="mask-inner whitespace-nowrap">
        {reactive
          ? text.split("").map((ch, i) => {
              const lime = text.endsWith("IT.") && i >= text.length - 3;
              return (
                <span key={i} data-ch className={lime ? "text-signal" : undefined} style={{ fontVariationSettings: "'wght' 500" }}>
                  {ch === " " ? " " : ch}
                </span>
              );
            })
          : text.endsWith("IT.")
            ? (
              <>
                {text.slice(0, -3)}
                <span className="text-signal">IT.</span>
              </>
            )
            : text}
      </span>
    </span>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const desk = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [time, setTime] = useState("");

  /* Intro timeline: plays once the loader hands over. */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let ctx: gsap.Context | null = null;
    const play = () => {
      document.documentElement.removeAttribute("data-hero-pending");
      if (prefersReducedMotion()) return;
      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.fromTo(".hero-reveal > .mask-inner", { yPercent: 108 }, { yPercent: 0, duration: 1.3, stagger: 0.085 })
          .from("[data-hero-fade]", { opacity: 0, y: 16, duration: 1, stagger: 0.06 }, "<0.45")
          .from("[data-hero-rule]", { scaleX: 0, transformOrigin: "0 50%", duration: 1.4, ease: "expo.inOut" }, "<");
      }, el);
    };
    if (introAlreadyDone()) play();
    else window.addEventListener(INTRO_DONE, play, { once: true });
    return () => {
      window.removeEventListener(INTRO_DONE, play);
      ctx?.revert();
    };
  }, []);

  /* Local time label (IST), updated each minute. */
  useEffect(() => {
    const fmt = () =>
      setTime(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata", hour12: false }).format(new Date()));
    fmt();
    const id = setInterval(fmt, 30_000);
    return () => clearInterval(id);
  }, []);

  /* Cursor-reactive typography (desktop, fine pointer, motion allowed, hero on screen). */
  useEffect(() => {
    const el = root.current;
    const box = desk.current;
    if (!el || !box || !fine || prefersReducedMotion()) return;
    const chars = Array.from(box.querySelectorAll<HTMLElement>("[data-ch]"));
    let centers: { x: number; y: number }[] = [];
    const weights = chars.map(() => 500);
    const measure = () => {
      centers = chars.map((c) => {
        const r = c.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
    };
    let px = -9999, py = -9999, raf = 0, inView = true, active = false;
    const frame = () => {
      let moving = false;
      for (let i = 0; i < chars.length; i++) {
        const c = centers[i];
        if (!c) continue;
        const d = Math.hypot(px - c.x, py - c.y);
        const target = 500 + 200 * Math.max(0, 1 - d / 260) - 160 * Math.max(0, Math.min(1, (d - 260) / 600)) * (active ? 1 : 0);
        weights[i] += (target - weights[i]) * 0.18;
        if (Math.abs(target - weights[i]) > 0.5) moving = true;
        chars[i].style.fontVariationSettings = `'wght' ${weights[i].toFixed(0)}`;
      }
      raf = moving && inView ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => {
      if (!raf && inView) raf = requestAnimationFrame(frame);
    };
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      active = true;
      const r = el.getBoundingClientRect();
      setCoords({ x: Math.round(((e.clientX - r.left) / r.width) * 1000) / 10, y: Math.round(((e.clientY - r.top) / r.height) * 1000) / 10 });
      if (!centers.length) measure();
      kick();
    };
    const onLeave = () => {
      px = py = -9999;
      active = false;
      kick();
    };
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (inView) kick();
    });
    io.observe(el);
    const remeasure = () => {
      centers = [];
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", remeasure);
    window.addEventListener("scroll", remeasure, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("scroll", remeasure);
    };
  }, [fine]);

  return (
    <section ref={root} id="top" aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col overflow-hidden pb-6 pt-20 md:pt-24">
      {/* Background: faint 12-col grid + one slow scan line. Nothing else competes with the type. */}
      <div aria-hidden className="grid-bg pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black_30%,transparent)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-full motion-safe:animate-[bs-scan_9s_linear_infinite]">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-signal/40 to-transparent" />
      </div>

      <div className="shell relative flex flex-1 flex-col">
        {/* Top technical row */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-12">
          <p data-hero-fade className="label col-span-1 md:col-span-4">
            <span className="label-strong">{profile.name}</span>
            <br />
            AI Engineer — Pune, IN
          </p>
          <p data-hero-fade className="label col-span-1 text-right md:col-span-4 md:col-start-9">
            <span className="inline-flex items-center gap-2">
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-signal" aria-hidden />
              <span className="label-strong">Final-year B.Tech · AI &amp; Analytics</span>
            </span>
            <br />
            <span suppressHydrationWarning>{time ? `IST ${time}` : "IST · UTC+5:30"}</span>
            {fine && (
              <span className="hidden md:inline" aria-hidden>
                {" "}· X {coords.x.toFixed(1).padStart(5, "0")} Y {coords.y.toFixed(1).padStart(5, "0")}
              </span>
            )}
          </p>
        </div>

        {/* Headline */}
        <h1 id="hero-title" className="mt-[clamp(1.75rem,5vh,4.5rem)] font-display font-medium uppercase leading-[0.86] tracking-[-0.045em]">
          <span className="sr-only">I don&apos;t just use intelligence. I build it.</span>
          <div ref={desk} aria-hidden className="hidden text-[clamp(3rem,9.4vw,13.5rem)] md:block">
            {DESKTOP.map((l) => (
              <div key={l.text} className={l.indent}>
                <Line text={l.text} reactive />
              </div>
            ))}
          </div>
          <div aria-hidden className="text-[clamp(2.35rem,11.4vw,4.6rem)] md:hidden">
            {MOBILE.map((t) => (
              <Line key={t} text={t} />
            ))}
          </div>
        </h1>

        <div data-hero-rule aria-hidden className="mt-8 h-px w-full bg-line-strong md:mt-7" />

        {/* Lower row: the claim on the left, the system that proves it on the right */}
        <div className="mt-6 grid gap-8 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-5">
            <p data-hero-fade className="max-w-[34rem] text-pretty text-[1.05rem] leading-relaxed text-ash md:text-lg">
              I design and engineer intelligent systems, AI-powered products and automated workflows that solve real-world problems.
            </p>
            <div data-hero-fade className="mt-6 flex flex-wrap gap-3">
              <a
                href="#work"
                className="btn btn-solid"
                data-cursor="Explore"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId("work");
                }}
              >
                Explore my work <ArrowDownRight size={15} aria-hidden />
              </a>
              <a href={profile.resume} target="_blank" rel="noopener" className="btn" data-cursor="Open">
                View resume <ArrowUpRight size={15} aria-hidden />
              </a>
            </div>
            <p data-hero-fade className="label mt-6" aria-label="Disciplines">
              {profile.roles.map((r, i) => (
                <span key={r}>
                  {i > 0 && " · "}
                  <span className="text-signal">0{i + 1}</span> {r}
                </span>
              ))}
            </p>
          </div>
          <div data-hero-fade className="min-w-0 md:col-span-7">
            <SystemTrace />
          </div>
        </div>

        {/* Scroll indicator */}
        <div data-hero-fade className="mt-auto flex items-center justify-between pt-8 md:pt-10">
          <span className="label">{profile.tagline}</span>
          <a
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              scrollToId("work");
            }}
            className="label group flex items-center gap-3 hover:text-bone"
            aria-label="Scroll to the next section"
          >
            <span className="hidden sm:inline">Scroll</span>
            <span aria-hidden className="relative block h-10 w-px overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-1/2 bg-signal motion-safe:animate-[bs-drip_1.8s_cubic-bezier(.16,1,.3,1)_infinite]" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
