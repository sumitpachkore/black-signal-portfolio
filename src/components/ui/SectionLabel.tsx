import { cn } from "@/lib/utils";

/** "[03] ———— SELECTED WORK ———— 03 / 07" — the recurring technical header of every section. */
export function SectionLabel({ code, label, total = "07", className }: { code: string; label: string; total?: string; className?: string }) {
  return (
    <div className={cn("label flex items-center gap-4", className)}>
      <span className="text-signal">[{code}]</span>
      <span className="label-strong">{label}</span>
      <span aria-hidden className="h-px flex-1 bg-line" />
      <span aria-hidden className="tabular-nums">
        {code} / {total}
      </span>
    </div>
  );
}
