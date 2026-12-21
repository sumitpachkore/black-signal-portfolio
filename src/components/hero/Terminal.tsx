"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillCategories, techs } from "@/data/skills";
import { timeline } from "@/data/experience";
import { cn, scrollToId } from "@/lib/utils";

/* A small terminal on the hero. Every answer comes from the site's own data, so it never says anything the rest of the page doesn't. */

type Line = { t: string; tone?: "muted" | "accent" | "err"; href?: string; external?: boolean };
type Entry = { cmd?: string; out: Line[] };

const built = projects.filter((p) => p.status !== "concept");
const SECTIONS: Record<string, string> = { projects: "work", about: "about", skills: "capabilities", how: "under-the-hood", try: "lab", journey: "journey", contact: "contact" };

const HELP: [string, string][] = [
  ["whoami", "who I am"],
  ["about", "a short summary"],
  ["skills", "tools I use, by area"],
  ["projects", "what I've built"],
  ["open <n>", "open a project's case study"],
  ["experience", "internships and projects, oldest first"],
  ["certs", "certificates"],
  ["contact", "email, LinkedIn, GitHub"],
  ["resume", "open my resume (PDF)"],
  ["goto <section>", Object.keys(SECTIONS).join(" · ")],
  ["clear", "clear the screen"],
];
const COMMANDS = ["help", "whoami", "about", "skills", "projects", "open", "experience", "certs", "contact", "resume", "goto", "clear"];

const WHOAMI: Line[] = [
  { t: `${profile.name}: AI engineer · Agentic AI developer · ML & computer vision engineer` },
  { t: "Final-year B.Tech CSE (AI & Analytics), MIT ADT University, Pune.", tone: "muted" },
];

export function Terminal({ className }: { className?: string }) {
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>([{ cmd: "whoami", out: [...WHOAMI, { t: "Type help, or tap a command below.", tone: "muted" }] }]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIndex, setHIndex] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = screen.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries]);

  function respond(raw: string): Line[] | "clear" {
    const [name = "", ...args] = raw.trim().split(/\s+/);
    const arg = args.join(" ").toLowerCase();
    switch (name.toLowerCase()) {
      case "":
        return [];
      case "help":
      case "ls":
        return HELP.map(([c, d]) => ({ t: `${c.padEnd(16, " ")}${d}` }));
      case "whoami":
        return WHOAMI;
      case "about":
        return [{ t: profile.summary }];
      case "skills":
        return skillCategories.map((c) => ({
          t: `${c.label.padEnd(18, " ")}${techs.filter((t) => t.category === c.id).map((t) => t.name).join(", ")}`,
        }));
      case "projects":
        return [
          ...built.map((p, i) => ({ t: `${i + 1}  ${p.title}  [${p.status === "completed" ? "done" : "in progress"}]` })),
          { t: "Type open 1 to read a case study.", tone: "muted" },
        ];
      case "open": {
        const p = built[Number(arg) - 1] ?? built.find((x) => x.slug === arg || x.title.toLowerCase().includes(arg));
        if (!arg || !p) return [{ t: `Usage: open <1-${built.length}>`, tone: "err" }];
        router.push(`/work/${p.slug}`);
        return [{ t: `Opening ${p.title}…`, tone: "accent" }];
      }
      case "experience":
        return timeline
          .filter((t) => t.kind === "experience" || t.kind === "project")
          .map((t) => ({ t: `${t.period.padEnd(22, " ")}${t.title} · ${t.org}` }));
      case "certs":
        return timeline.filter((t) => t.kind === "certification").map((t) => ({ t: `${t.period.padEnd(22, " ")}${t.title} · ${t.org}` }));
      case "contact":
        return [
          { t: `email     ${profile.email}`, href: `mailto:${profile.email}` },
          { t: "linkedin  linkedin.com/in/sumit-pachkore-685b9228a", href: profile.linkedin, external: true },
          { t: "github    github.com/sumitpachkore", href: profile.github, external: true },
        ];
      case "resume":
        window.open(profile.resume, "_blank", "noopener");
        return [{ t: "Opening resume (PDF)…", tone: "accent", href: profile.resume, external: true }];
      case "goto": {
        const id = SECTIONS[arg];
        if (!id) return [{ t: `Usage: goto <${Object.keys(SECTIONS).join("|")}>`, tone: "err" }];
        scrollToId(id);
        return [{ t: `Going to ${arg}…`, tone: "accent" }];
      }
      case "clear":
        return "clear";
      case "sudo":
        return [{ t: "Permission denied. Try: contact", tone: "err" }];
      default:
        return [{ t: `command not found: ${name}. Type help.`, tone: "err" }];
    }
  }

  function run(cmd: string) {
    const out = respond(cmd);
    if (out === "clear") setEntries([]);
    else setEntries((e) => [...e, { cmd, out }].slice(-30));
    if (cmd.trim()) setHistory((h) => [cmd, ...h].slice(0, 30));
    setHIndex(-1);
    setValue("");
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      run(value);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const i = Math.min(hIndex + 1, history.length - 1);
      if (history[i] !== undefined) {
        setHIndex(i);
        setValue(history[i]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const i = hIndex - 1;
      setHIndex(Math.max(i, -1));
      setValue(i >= 0 ? history[i] : "");
    } else if (e.key === "Tab" && value.trim()) {
      const match = COMMANDS.find((c) => c.startsWith(value.trim().toLowerCase()));
      if (match) {
        e.preventDefault();
        setValue(match + (match === "open" || match === "goto" ? " " : ""));
      }
    }
  }

  const prompt = (
    <span className="shrink-0 text-signal">
      sumit@portfolio:~<span className="text-bone">$</span>
    </span>
  );

  return (
    <div className={cn("min-w-0", className)}>
      <div className="overflow-hidden border border-line-strong bg-[#0b0d0f]" onClick={() => input.current?.focus()}>
        <div className="flex items-center gap-2 border-b border-line bg-coal px-4 py-2.5">
          <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="ml-3 font-mono text-xs text-concrete">sumit@portfolio: ~</span>
        </div>
        <div
          ref={screen}
          role="log"
          aria-live="polite"
          aria-label="Terminal output"
          className="h-[15.5rem] overflow-y-auto px-4 py-4 font-mono text-[0.8125rem] leading-relaxed md:h-[17rem]"
        >
          {entries.map((en, i) => (
            <div key={i} className="mb-3">
              {en.cmd !== undefined && (
                <p className="flex gap-2">
                  {prompt}
                  <span className="break-all text-bone">{en.cmd}</span>
                </p>
              )}
              {en.out.map((l, j) => {
                const cls = cn(
                  "whitespace-pre-wrap break-words",
                  l.tone === "muted" ? "text-concrete" : l.tone === "accent" ? "text-signal" : l.tone === "err" ? "text-alert" : "text-bone",
                );
                return l.href ? (
                  <p key={j} className={cls}>
                    <a href={l.href} target={l.external ? "_blank" : undefined} rel={l.external ? "noopener" : undefined} className="underline decoration-line-strong underline-offset-4 hover:text-signal">
                      {l.t}
                    </a>
                  </p>
                ) : (
                  <p key={j} className={cls}>
                    {l.t}
                  </p>
                );
              })}
            </div>
          ))}
          <label className="flex items-center gap-2">
            {prompt}
            <span className="sr-only">Terminal command</span>
            <input
              ref={input}
              value={value}
              onChange={(e) => setValue(e.target.value.slice(0, 80))}
              onKeyDown={onKey}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              enterKeyHint="send"
              className="min-w-0 flex-1 bg-transparent font-mono text-bone caret-signal outline-none"
            />
          </label>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Quick commands">
        {["help", "skills", "projects", "experience", "contact", "resume", "clear"].map((c) => (
          <button key={c} type="button" onClick={() => run(c)} className="chip font-mono normal-case hover:border-signal hover:text-signal">
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
