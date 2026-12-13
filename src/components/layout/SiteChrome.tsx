"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Nav } from "@/components/navigation/Nav";
import { Cursor } from "@/components/cursor/Cursor";
import { blip, initSound, isSoundOn, onSoundChange, setSound } from "@/lib/sound";

const CommandPalette = dynamic(() => import("@/components/navigation/CommandPalette").then((m) => m.CommandPalette), { ssr: false });

interface ChromeState {
  paletteOpen: boolean;
  openPalette: () => void;
  closePalette: () => void;
  sound: boolean;
  toggleSound: () => void;
}

const ChromeContext = createContext<ChromeState | null>(null);

export function useChrome() {
  const ctx = useContext(ChromeContext);
  if (!ctx) throw new Error("useChrome must be used inside <SiteChrome>");
  return ctx;
}

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [sound, setSoundState] = useState(false);

  useEffect(() => {
    initSound();
    setSoundState(isSoundOn());
    return onSoundChange(setSoundState);
  }, []);

  const openPalette = useCallback(() => {
    setPaletteOpen(true);
    blip("open");
  }, []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const toggleSound = useCallback(() => setSound(!isSoundOn()), []);

  // Global shortcuts: "/" and Ctrl/⌘+K open the palette (never while typing in a field).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setPaletteOpen((o) => !o);
        blip("open");
      } else if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setPaletteOpen(true);
        blip("open");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = useMemo(
    () => ({ paletteOpen, openPalette, closePalette, sound, toggleSound }),
    [paletteOpen, openPalette, closePalette, sound, toggleSound],
  );

  return (
    <ChromeContext.Provider value={value}>
      {/* framer-motion follows the OS "reduce motion" setting: transforms are skipped, fades stay. */}
      <MotionConfig reducedMotion="user">
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Cursor />
      <AnimatePresence>{paletteOpen && <CommandPalette key="palette" onClose={closePalette} />}</AnimatePresence>
      </MotionConfig>
    </ChromeContext.Provider>
  );
}
