"use client";

import { useEffect } from "react";
import { INTRO_DONE, introAlreadyDone } from "@/components/loader/Loader";

/** Arriving at /#work from another page: scroll there once the intro has handed over. */
export function HashScroll() {
  useEffect(() => {
    const go = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    };
    if (introAlreadyDone()) go();
    else window.addEventListener(INTRO_DONE, go, { once: true });
    return () => window.removeEventListener(INTRO_DONE, go);
  }, []);
  return null;
}
