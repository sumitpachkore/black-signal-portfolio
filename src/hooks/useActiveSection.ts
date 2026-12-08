"use client";
import { useEffect, useState } from "react";
import { sections } from "@/data/profile";

/** Tracks which homepage section occupies the reading line (40% from the top). */
export function useActiveSection() {
  const [active, setActive] = useState<string>("top");
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}
