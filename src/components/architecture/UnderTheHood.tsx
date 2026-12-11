"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { MaskHeading, Reveal } from "@/components/animations/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ArchitectureDiagram } from "@/components/architecture/ArchitectureDiagram";
import { architectures } from "@/data/architectures";
import { projectBySlug } from "@/data/projects";
import { blip } from "@/lib/sound";
import { cn } from "@/lib/utils";

const STATUS_LABEL = {
  implemented: "Implemented",
  "in-development": "In development",
  proposed: "Proposed architecture",
} as const;

export function UnderTheHood() {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const arch = architectures[i];

  const onKey = (e: React.KeyboardEvent, idx: number) => {
    let n = idx;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (idx + 1) % architectures.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (idx - 1 + architectures.length) % architectures.length;
    else return;
    e.preventDefault();
    setI(n);
    tabs.current[n]?.focus();
  };

  return (
    <section id="under-the-hood" aria-labelledby="hood-title" className="relative border-y border-line py-24 md:py-40">
      <div className="shell">
        <SectionLabel code="04" label="Under the Hood" />
        {/* Blueprint title block: a different rhythm from the giant headlines elsewhere. */}
        <div className="grid-bg mt-12 grid gap-8 border border-line px-5 py-10 md:mt-16 md:grid-cols-12 md:px-10 md:py-14">
          <MaskHeading id="hood-title" lines={["UNDER", "THE HOOD."]} className="text-[clamp(2.6rem,6.5vw,6.5rem)] leading-[0.9] md:col-span-6" />
          <Reveal className="self-end md:col-span-6">
            <p data-reveal className="text-pretty leading-relaxed text-ash">
              How the systems are actually wired. Select any component to see its responsibility, its input and output contract and the tools
              behind it. Built systems are marked <span className="text-signal">implemented</span>; concept designs are marked{" "}
              <span className="text-bone">proposed</span>. Market Intelligence can be run step by step on sample data, with you as the human approver.
            </p>
          </Reveal>
        </div>

        <div role="tablist" aria-label="Architectures" className="scrollbar-none mt-12 flex gap-0 overflow-x-auto border-b border-line">
          {architectures.map((a, idx) => (
            <button
              key={a.id}
              ref={(el) => {
                tabs.current[idx] = el;
              }}
              role="tab"
              id={`arch-tab-${a.id}`}
              aria-selected={idx === i}
              aria-controls={`arch-panel`}
              tabIndex={idx === i ? 0 : -1}
              onClick={() => {
                setI(idx);
                blip();
              }}
              onKeyDown={(e) => onKey(e, idx)}
              className={cn(
                "relative shrink-0 px-4 py-4 text-left transition-colors first:pl-0",
                idx === i ? "text-bone" : "text-concrete hover:text-bone",
              )}
            >
              <span className="label block text-[0.6875rem]">
                {String(idx + 1).padStart(2, "0")} · {a.status === "proposed" ? "Proposed" : a.status === "implemented" ? "Built" : "In build"}
              </span>
              <span className="mt-1 block whitespace-nowrap font-display text-lg tracking-tight">{a.title.split(" · ")[0]}</span>
              <span aria-hidden className={cn("absolute inset-x-4 bottom-[-1px] h-0.5 bg-signal transition-transform duration-500 first:left-0", idx === i ? "scale-x-100" : "scale-x-0")} />
            </button>
          ))}
        </div>

        <div id="arch-panel" role="tabpanel" aria-labelledby={`arch-tab-${arch.id}`} className="mt-8">
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className={cn("label", arch.status === "implemented" ? "text-signal" : "text-bone")}>
                {arch.status === "proposed" ? "◇ " : "◆ "}
                {STATUS_LABEL[arch.status]}
              </p>
              <h3 className="mt-2 text-[clamp(1.5rem,2.6vw,2.4rem)] leading-tight">{(() => { const t = arch.title.split(" · ")[1] ?? ""; return t.charAt(0).toUpperCase() + t.slice(1); })()}</h3>
              <p className="mt-2 max-w-2xl text-sm text-concrete">{arch.note}</p>
            </div>
            {arch.project && (
              <Link href={`/work/${arch.project}`} className="label group inline-flex items-center gap-1.5 hover:text-signal" data-cursor="Open">
                Case study · {projectBySlug[arch.project]?.shortTitle}
                <ArrowUpRight size={13} aria-hidden />
              </Link>
            )}
          </div>
          <ArchitectureDiagram key={arch.id} arch={arch} />
        </div>
      </div>
    </section>
  );
}
