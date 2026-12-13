"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useChrome } from "@/components/layout/SiteChrome";
import { useActiveSection } from "@/hooks/useActiveSection";
import { profile, sections } from "@/data/profile";
import { cn, scrollToId } from "@/lib/utils";
import { blip } from "@/lib/sound";

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-[0.95rem] font-semibold tracking-[-0.01em]", className)}>
      Sumit Pachkore<span className="text-signal">.</span>
    </span>
  );
}

const quickLinks = [
  { id: "work", label: "Projects" },
  { id: "journey", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const active = useActiveSection();
  const { openPalette } = useChrome();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();

  const current = isHome ? sections.find((s) => s.id === active) ?? sections[0] : null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  const go = (id: string) => (e: React.MouseEvent) => {
    if (!isHome) return; // let the link navigate to /#id
    e.preventDefault();
    setMenu(false);
    blip();
    scrollToId(id);
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500",
          scrolled || menu ? "border-b border-line bg-obsidian" : "border-b border-transparent",
        )}
      >
        <nav aria-label="Primary" className="shell flex h-14 items-center gap-6 md:h-16">
          <Link href="/" onClick={go("top")} className="shrink-0" data-cursor="home" aria-label="Sumit Pachkore, home">
            <Brand />
          </Link>

          {/* Active section indicator */}
          <div className="label hidden min-w-0 flex-1 items-center gap-3 md:flex" aria-live="polite">
            <span aria-hidden className="h-px w-8 bg-line-strong" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={current?.id ?? "case"}
                initial={{ y: 8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -8, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="truncate"
              >
                {current ? (
                  <>
                    <span className="text-signal">{current.code}</span> <span className="label-strong">{current.label}</span>
                  </>
                ) : (
                  <>
                    <span className="label-strong">Case study</span>
                  </>
                )}
              </motion.span>
            </AnimatePresence>
          </div>

          <ul className="ml-auto hidden items-center gap-7 md:flex">
            {quickLinks.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/#${l.id}`}
                  onClick={go(l.id)}
                  aria-current={isHome && active === l.id ? "true" : undefined}
                  className={cn(
                    "label relative py-2 transition-colors hover:text-bone",
                    isHome && active === l.id && "text-signal hover:text-signal",
                  )}
                >
                  {l.label}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-x-0 -bottom-0.5 h-px origin-left bg-signal transition-transform duration-300",
                      isHome && active === l.id ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </Link>
              </li>
            ))}
          </ul>

          <div className="ml-auto flex items-center gap-1 md:ml-2">
            <a
              href={profile.resume}
              target="_blank"
              rel="noopener"
              className="label label-strong inline-flex h-9 items-center gap-1.5 border border-line-strong px-3 transition-colors hover:border-signal hover:text-signal"
            >
              Resume <ArrowUpRight size={13} aria-hidden />
            </a>
            <button
              type="button"
              onClick={openPalette}
              className="label hidden h-9 items-center gap-2 border border-line px-3 transition-colors hover:border-signal hover:text-signal md:inline-flex"
              title="Open command palette (Ctrl K or /)"
              aria-keyshortcuts="Control+K /"
            >
              <span>Command</span>
              <kbd className="font-mono text-[0.6875rem] text-bone">Ctrl K</kbd>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenu((m) => !m);
                blip("open");
              }}
              aria-expanded={menu}
              aria-controls="mobile-menu"
              className="label label-strong h-10 px-2 md:hidden"
            >
              {menu ? "Close" : "Menu"}
              {current && !menu && <span className="ml-2 text-signal">{current.code}</span>}
            </button>
          </div>
        </nav>
        {/* Reading progress: how far down the page you are. */}
        {isHome && (
          <motion.span aria-hidden style={{ scaleX: scrollYProgress }} className="absolute inset-x-0 bottom-[-1px] h-px origin-left bg-signal/70" />
        )}
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {menu && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 flex flex-col bg-obsidian pt-14 md:hidden"
          >
            <ol className="shell flex flex-1 flex-col justify-center gap-1">
              {sections.map((s, i) => (
                <motion.li
                  key={s.id}
                  initial={{ y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.08 + i * 0.035, duration: 0.5 }}
                >
                  <Link
                    href={`/#${s.id}`}
                    onClick={(e) => {
                      if (!isHome) {
                        setMenu(false);
                        return;
                      }
                      go(s.id)(e);
                    }}
                    aria-current={isHome && active === s.id ? "true" : undefined}
                    className={cn(
                      "flex items-baseline gap-4 border-b border-line py-3 font-display text-[2.1rem] leading-none tracking-tight",
                      isHome && active === s.id ? "text-signal" : "text-bone",
                    )}
                  >
                    <span className="label w-7">{s.code}</span>
                    {s.label}
                  </Link>
                </motion.li>
              ))}
            </ol>
            <div className="shell flex flex-wrap gap-3 pb-8 pt-6">
              <a href={profile.resume} target="_blank" rel="noopener" className="btn">
                Resume
              </a>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setMenu(false);
                  openPalette();
                }}
              >
                Commands
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
