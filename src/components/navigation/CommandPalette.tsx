"use client";

import { motion } from "framer-motion";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import type { Command } from "@/types";
import { profile, sections } from "@/data/profile";
import { projects } from "@/data/projects";
import { scrollToId, cn } from "@/lib/utils";
import { blip, isSoundOn, setSound } from "@/lib/sound";

function score(cmd: Command, q: string) {
  if (!q) return 1;
  const hay = `${cmd.label} ${cmd.keywords ?? ""} ${cmd.group}`.toLowerCase();
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  let s = 0;
  for (const t of terms) {
    const i = hay.indexOf(t);
    if (i === -1) return 0;
    s += i === 0 ? 3 : hay[i - 1] === " " ? 2 : 1;
  }
  return s;
}

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const restore = useRef<HTMLElement | null>(null);
  const listId = useId();

  const commands: Command[] = useMemo(() => {
    const nav = (id: string) => () => {
      onClose();
      if (pathname === "/") setTimeout(() => scrollToId(id), 30);
      else router.push(id === "top" ? "/" : `/#${id}`);
    };
    return [
      ...sections.map<Command>((s) => ({
        id: `nav-${s.id}`,
        label: s.id === "top" ? "Home" : s.label,
        group: "Navigate",
        hint: s.code,
        keywords: s.id === "capabilities" ? "skills stack" : s.id === "work" ? "projects portfolio" : s.id === "lab" ? "playground demo ai" : s.id === "journey" ? "timeline experience education" : s.id === "about" ? "about mind" : s.id === "under-the-hood" ? "architecture diagrams" : s.id,
        run: nav(s.id),
      })),
      ...projects.map<Command>((p) => ({
        id: `work-${p.slug}`,
        label: p.title,
        group: "Work",
        hint: p.status === "completed" ? "DONE" : p.status === "concept" ? "CONCEPT" : "IN BUILD",
        keywords: `${p.kicker} case study project`,
        run: () => {
          onClose();
          router.push(`/work/${p.slug}`);
        },
      })),
      {
        id: "resume",
        label: "Open resume (PDF)",
        group: "Actions",
        keywords: "cv download",
        run: () => {
          onClose();
          window.open(profile.resume, "_blank", "noopener");
        },
      },
      {
        id: "copy-email",
        label: "Copy email address",
        group: "Actions",
        hint: profile.email,
        keywords: "mail contact",
        run: async () => {
          try {
            await navigator.clipboard.writeText(profile.email);
            setToast("Email copied");
            blip("confirm");
            setTimeout(onClose, 700);
          } catch {
            setToast(profile.email);
          }
        },
      },
      { id: "linkedin", label: "Open LinkedIn", group: "Actions", keywords: "social profile", run: () => { onClose(); window.open(profile.linkedin, "_blank", "noopener"); } },
      { id: "github", label: "Open GitHub", group: "Actions", keywords: "code repositories", run: () => { onClose(); window.open(profile.github, "_blank", "noopener"); } },
      {
        id: "sound",
        label: isSoundOn() ? "Mute interface sound" : "Turn on interface sound",
        group: "Actions",
        keywords: "audio volume mute",
        run: () => {
          setSound(!isSoundOn());
          onClose();
        },
      },
      {
        id: "replay",
        label: "Replay intro sequence",
        group: "Actions",
        keywords: "loader animation",
        run: () => {
          try {
            sessionStorage.removeItem("bs-intro");
            localStorage.removeItem("bs-intro");
          } catch {}
          window.location.href = "/";
        },
      },
    ];
  }, [onClose, pathname, router]);

  const results = useMemo(
    () =>
      commands
        .map((c) => ({ c, s: score(c, q) }))
        .filter((r) => r.s > 0)
        .sort((a, b) => (q ? b.s - a.s : 0))
        .map((r) => r.c),
    [commands, q],
  );

  useEffect(() => setIdx(0), [q]);

  useEffect(() => {
    restore.current = document.activeElement as HTMLElement;
    input.current?.focus();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
      restore.current?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-index="${idx}"]`)?.scrollIntoView({ block: "nearest" });
  }, [idx]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setIdx((i) => (results.length ? (i + 1) % results.length : 0));
      blip();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIdx((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
      blip();
    } else if (e.key === "Enter") {
      e.preventDefault();
      const cmd = results[idx];
      if (cmd) {
        blip("confirm");
        cmd.run();
      }
    } else if (e.key === "Tab") {
      e.preventDefault(); // keep focus inside the dialog
    }
  };

  let lastGroup = "";

  return (
    <div className="fixed inset-0 z-[150] flex items-start justify-center px-3 pt-[12vh] md:pt-[16vh]" onKeyDown={onKeyDown}>
      <motion.div
        className="absolute inset-0 bg-obsidian/80"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        aria-hidden
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        initial={{ opacity: 0, y: -12, clipPath: "inset(0 0 100% 0)" }}
        animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[40rem] border border-line-strong bg-coal"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={16} className="text-signal" aria-hidden />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Type a command or search…"
            className="h-14 flex-1 bg-transparent font-mono text-sm text-bone placeholder:text-concrete focus:outline-none"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={results[idx] ? `cmd-${results[idx].id}` : undefined}
            aria-label="Search commands"
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="label border border-line px-1.5 py-0.5">Esc</kbd>
        </div>

        <ul ref={list} id={listId} role="listbox" aria-label="Commands" className="max-h-[min(60vh,26rem)] overflow-y-auto py-2">
          {results.length === 0 && <li className="label px-4 py-6">No command matches “{q}”.</li>}
          {results.map((c, i) => {
            const header = !q && c.group !== lastGroup;
            lastGroup = c.group;
            return (
              <li key={c.id} role="presentation">
                {header && <div className="label px-4 pb-1 pt-3 text-[0.6875rem]">{c.group}</div>}
                <div
                  id={`cmd-${c.id}`}
                  role="option"
                  aria-selected={i === idx}
                  data-index={i}
                  onMouseMove={() => i !== idx && setIdx(i)}
                  onClick={() => {
                    blip("confirm");
                    c.run();
                  }}
                  className={cn(
                    "mx-2 flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm transition-colors",
                    i === idx ? "bg-bone text-obsidian" : "text-ash",
                  )}
                >
                  <span className={cn("h-1.5 w-1.5 shrink-0", i === idx ? "bg-obsidian" : "bg-line-strong")} aria-hidden />
                  <span className="flex-1 truncate">{c.label}</span>
                  {c.hint && <span className={cn("font-mono text-[0.6875rem] uppercase tracking-wider", i === idx ? "text-obsidian/70" : "text-concrete")}>{c.hint}</span>}
                  {i === idx && <CornerDownLeft size={13} aria-hidden />}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="label flex items-center gap-4 border-t border-line px-4 py-2.5 text-[0.6875rem]">
          <span>↑↓ navigate</span>
          <span>↵ select</span>
          <span>esc close</span>
          <span className="ml-auto" role="status" aria-live="polite">
            {toast && <span className="text-signal">{toast}</span>}
          </span>
        </div>
      </motion.div>
    </div>
  );
}
