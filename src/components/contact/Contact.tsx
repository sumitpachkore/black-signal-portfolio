"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Send } from "lucide-react";
import { MaskHeading, Reveal } from "@/components/animations/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { profile } from "@/data/profile";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";

type Fields = { name: string; email: string; message: string; company: string };
type Errors = Partial<Record<keyof Fields, string>>;
type State = "idle" | "sending" | "sent" | "error" | "fallback";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your name.";
  if (!EMAIL_RE.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.message.trim().length < 20) e.message = "A few more words, please (20 characters minimum).";
  if (f.message.length > 3000) e.message = "Please keep it under 3000 characters.";
  return e;
}

export function Contact() {
  const [copied, setCopied] = useState(false);
  const [f, setF] = useState<Fields>({ name: "", email: "", message: "", company: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<State>("idle");
  const [note, setNote] = useState("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      blip("confirm");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(`Hello from ${f.name || "your portfolio"}`)}&body=${encodeURIComponent(f.message)}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(f);
    setErrors(errs);
    if (Object.keys(errs).length) {
      blip("error");
      const first = Object.keys(errs)[0];
      document.getElementById(`c-${first}`)?.focus();
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const json = (await res.json()) as { ok: boolean; message?: string; code?: string; errors?: Errors };
      if (json.ok) {
        setState("sent");
        blip("confirm");
        setF({ name: "", email: "", message: "", company: "" });
      } else if (json.code === "not_configured") {
        setState("fallback");
      } else {
        if (json.errors) setErrors(json.errors);
        setNote(json.message ?? "Something went wrong.");
        setState("error");
        blip("error");
      }
    } catch {
      setNote("Network error: the message was not sent.");
      setState("error");
      blip("error");
    }
  };

  const field = (k: keyof Fields) => ({
    id: `c-${k}`,
    name: k,
    value: f[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setF((p) => ({ ...p, [k]: e.target.value }));
      if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }));
      if (state === "error" || state === "sent") setState("idle");
    },
    "aria-invalid": !!errors[k],
    "aria-describedby": errors[k] ? `c-${k}-err` : undefined,
  });

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden pb-10 pt-24 md:pt-40">
      <div className="shell">
        <SectionLabel code="07" label="Contact" />
        <MaskHeading
          id="contact-title"
          lines={["HAVE AN", "INTERESTING", "PROBLEM?", "LET'S BUILD", "SOMETHING."]}
          highlight={["SOMETHING."]}
          className="mt-12 text-[length:var(--text-giant)] md:mt-20"
          lineClassName="md:[&:nth-child(n+4)]:pl-[25%]"
        />

        <div className="mt-20 grid gap-16 md:mt-28 lg:grid-cols-12 lg:gap-6">
          {/* Channels */}
          <Reveal className="lg:col-span-5">
            <p data-reveal className="label">Direct line</p>
            <div data-reveal className="mt-4 flex flex-wrap items-center gap-3">
              <a href={`mailto:${profile.email}`} className="break-all font-display text-[clamp(1.35rem,2.6vw,2.4rem)] leading-none tracking-tight hover:text-signal" data-cursor="Write">
                {profile.email}
              </a>
              <button type="button" onClick={copy} className="chip hover:text-bone" aria-label="Copy email address">
                {copied ? <Check size={12} aria-hidden /> : <Copy size={12} aria-hidden />}
                {copied ? "Copied" : "Copy"}
              </button>
              <span role="status" aria-live="polite" className="sr-only">
                {copied ? "Email address copied to clipboard" : ""}
              </span>
            </div>
            <ul data-reveal className="mt-10 border-t border-line">
              {[
                { label: "LinkedIn", href: profile.linkedin, meta: "/in/sumit-pachkore" },
                { label: "GitHub", href: profile.github, meta: "@sumitpachkore" },
                { label: "Resume", href: profile.resume, meta: "PDF · Nov 2026" },
              ].map((l) => (
                <li key={l.label} className="border-b border-line">
                  <a href={l.href} target="_blank" rel="noopener" className="group flex items-center justify-between py-5" data-cursor="Open">
                    <span className="font-display text-2xl tracking-tight group-hover:text-signal">{l.label}</span>
                    <span className="label flex items-center gap-2">
                      {l.meta} <ArrowUpRight size={14} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p data-reveal className="label mt-6">
              Based in {profile.location}
            </p>
          </Reveal>

          {/* Form */}
          <form onSubmit={submit} noValidate className="lg:col-span-6 lg:col-start-7" aria-describedby="contact-status">
            <p className="label">Or send a message</p>
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="c-name" className="label text-[0.6875rem]">Name</label>
                <input {...field("name")} autoComplete="name" className={cn("field", errors.name && "border-alert")} maxLength={80} />
                {errors.name && <p id="c-name-err" className="mt-1.5 text-xs text-alert">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="c-email" className="label text-[0.6875rem]">Email</label>
                <input {...field("email")} type="email" autoComplete="email" inputMode="email" className={cn("field", errors.email && "border-alert")} maxLength={120} />
                {errors.email && <p id="c-email-err" className="mt-1.5 text-xs text-alert">{errors.email}</p>}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="c-message" className="label text-[0.6875rem]">What are you building?</label>
                <textarea {...field("message")} rows={5} className={cn("field resize-y", errors.message && "border-alert")} maxLength={3000} />
                <div className="mt-1.5 flex justify-between">
                  {errors.message ? <p id="c-message-err" className="text-xs text-alert">{errors.message}</p> : <span />}
                  <span className="label tabular-nums">{f.message.length}/3000</span>
                </div>
              </div>
              {/* Honeypot: hidden from people, tempting to bots */}
              <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor="c-company">Company</label>
                <input {...field("company")} tabIndex={-1} autoComplete="off" />
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button type="submit" disabled={state === "sending"} className="btn btn-solid disabled:opacity-60" data-cursor="Send">
                <Send size={14} aria-hidden /> {state === "sending" ? "Sending…" : "Send message"}
              </button>
              <div id="contact-status" role="status" aria-live="polite" className="text-sm">
                {state === "sent" && <span className="text-signal">✓ Sent. I&apos;ll reply to the email you gave.</span>}
                {state === "error" && <span className="text-alert">{note}</span>}
              </div>
            </div>

            {state === "fallback" && (
              <div className="mt-6 border border-line p-4 text-sm leading-relaxed text-ash" role="status">
                <p className="label text-bone">Almost there</p>
                <p className="mt-2">Direct sending isn&apos;t switched on for this deployment. Your message is ready in your email app instead:</p>
                <a href={mailto} className="btn mt-4">
                  Open in email app <ArrowUpRight size={14} aria-hidden />
                </a>
              </div>
            )}
          </form>
        </div>
      </div>

      <Footer />
    </section>
  );
}

function Footer() {
  return (
    <footer className="shell mt-32 md:mt-48">
      <svg aria-hidden viewBox="0 0 1000 132" className="block h-auto w-full select-none">
        <text x="0" y="118" textLength="1000" lengthAdjust="spacingAndGlyphs" className="font-display" fontSize="150" fontWeight="500" letterSpacing="-6" fill="rgb(245 245 240 / 0.06)">
          BLACK<tspan fill="rgb(197 255 67 / 0.4)">/</tspan>SIGNAL
        </text>
      </svg>
      <div className="label mt-6 flex flex-col gap-3 border-t border-line pt-6 md:flex-row md:items-center md:justify-between">
        <span>
          BLACK <span className="text-signal">/</span> SIGNAL® · {profile.name} · {new Date().getFullYear()}
        </span>
        <span>{profile.tagline}</span>
        <span>
          Press <kbd className="text-bone">/</kbd> for commands
        </span>
      </div>
    </footer>
  );
}
