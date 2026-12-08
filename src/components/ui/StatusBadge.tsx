import type { ProjectStatus } from "@/types";
import { statusMeta } from "@/data/projects";
import { cn } from "@/lib/utils";

/** Status is never colour-only: shape + text. Completed = solid lime square, in build = half, concept = outline. */
export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  return (
    <span className={cn("label inline-flex items-center gap-2 whitespace-nowrap", status === "completed" ? "text-signal" : "text-bone", className)}>
      <span
        aria-hidden
        className={cn(
          "inline-block h-2 w-2",
          status === "completed" && "bg-signal",
          status === "in-development" && "border border-bone bg-[linear-gradient(90deg,var(--color-bone)_50%,transparent_50%)]",
          status === "concept" && "border border-concrete",
        )}
      />
      {statusMeta[status].label}
    </span>
  );
}
