import { cn } from "@/lib/utils";

/** Small section header: number, name, rule. */
export function SectionLabel({ code, label, className }: { code: string; label: string; className?: string }) {
  return (
    <div className={cn("label flex items-center gap-4", className)}>
      <span className="tabular-nums text-signal">{code}</span>
      <span className="label-strong">{label}</span>
      <span aria-hidden className="h-px flex-1 bg-line" />
    </div>
  );
}
