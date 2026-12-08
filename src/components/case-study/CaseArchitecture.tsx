"use client";

import { ArchitectureDiagram } from "@/components/architecture/ArchitectureDiagram";
import { architectureById } from "@/data/architectures";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";

export function CaseArchitecture({ id }: { id: string }) {
  const arch = architectureById[id];
  if (!arch) return null;
  return (
    <ErrorBoundary label="Architecture diagram">
      <ArchitectureDiagram arch={arch} />
    </ErrorBoundary>
  );
}
