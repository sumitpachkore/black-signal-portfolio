"use client";
import { gsap } from "gsap";

/* Core GSAP only (loader + hero timelines). Scroll effects use IntersectionObserver / passive
   scroll listeners instead of ScrollTrigger, which measures the whole page on load and resize. */
if (typeof window !== "undefined") {
  gsap.defaults({ ease: "expo.out", duration: 1 });
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap };
