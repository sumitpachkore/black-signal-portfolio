"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { observeOnce } from "@/lib/observe";
import { cn } from "@/lib/utils";

/* One animation system for the whole site, so effects don't multiply:
   • <Reveal>       fades/slides direct [data-reveal] children (or itself) in, staggered, once.
   • <MaskHeading>  slides each line up from behind a mask (text clipping reveal).
   • <MaskImage>    wipes a visual in with a clip-path (image masking).
   Content is visible by default and only hidden once JS has mounted (no-JS safe).
   These use plain style writes + CSS transitions: no layout reads, no scroll-position measuring. */

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

/** Set start state now; on first sight, transition to the end state, then clean up inline styles. */
function stage(items: HTMLElement[], from: Partial<CSSStyleDeclaration>, to: Partial<CSSStyleDeclaration>, duration: number, stagger: number, trigger: Element) {
  items.forEach((el) => Object.assign(el.style, from));
  const timers: number[] = [];
  const stop = observeOnce(trigger, () => {
    items.forEach((el, i) => {
      el.style.transition = `transform ${duration}s ${EASE} ${i * stagger}s, opacity ${duration}s ${EASE} ${i * stagger}s, clip-path ${duration}s ${EASE} ${i * stagger}s`;
      Object.assign(el.style, to);
      timers.push(window.setTimeout(() => {
        el.style.transition = el.style.transform = el.style.opacity = el.style.clipPath = "";
      }, (duration + i * stagger) * 1000 + 50));
    });
  });
  return () => {
    stop();
    timers.forEach(clearTimeout);
    items.forEach((el) => (el.style.transition = el.style.transform = el.style.opacity = el.style.clipPath = ""));
  };
}

export function Reveal({
  as: Tag = "div",
  children,
  className,
  stagger = 0.08,
  y = 28,
  start = "top 85%",
  ...rest
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  stagger?: number;
  y?: number;
  start?: string;
} & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const targets = el.querySelectorAll<HTMLElement>(":scope [data-reveal]");
    const items = targets.length ? Array.from(targets) : [el];
    return stage(items, { opacity: "0", transform: `translate3d(0, ${y}px, 0)` }, { opacity: "1", transform: "translate3d(0, 0, 0)" }, 1.1, stagger, el);
  }, [stagger, y, start]);
  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  );
}

export function MaskHeading({
  lines,
  as: Tag = "h2",
  className,
  lineClassName,
  highlight,
  id,
}: {
  lines: string[];
  as?: ElementType;
  className?: string;
  lineClassName?: string;
  /** words to colour signal-lime */
  highlight?: string[];
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const lines = Array.from(el.querySelectorAll<HTMLElement>(".mask-inner"));
    return stage(lines, { transform: "translate3d(0, 108%, 0)" }, { transform: "translate3d(0, 0, 0)" }, 1.25, 0.09, el);
  }, []);
  return (
    <Tag ref={ref} id={id} className={className}>
      {lines.map((line, i) => (
        <span key={i} className={cn("mask-line", lineClassName)}>
          <span className="mask-inner">{decorate(line, highlight)}</span>
        </span>
      ))}
    </Tag>
  );
}

function decorate(line: string, highlight?: string[]) {
  if (!highlight?.length) return line;
  const re = new RegExp(`(${highlight.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return line.split(re).map((part, i) =>
    highlight.includes(part) ? (
      <span key={i} className="text-signal">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function MaskImage({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    return stage([el], { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, 1.4, 0, el);
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
