/* ──────────────────────────────────────────────────────────────
   Shared types
   ────────────────────────────────────────────────────────────── */

export type ProjectStatus = "completed" | "in-development" | "concept";

export type ProjectCategory = "agentic" | "generative" | "ml-vision" | "security" | "product";

export interface ProjectSection {
  heading: string;
  body?: string;
  points?: string[];
}

/** Screen recording of the real app */
export interface DemoVideo {
  src: string;
  poster: string;
  seconds: number;
  description: string;
}

export interface Project {
  slug: string;
  index: string; // "01"
  title: string;
  shortTitle: string;
  kicker: string; // one-line label shown above title
  summary: string;
  status: ProjectStatus;
  /** Free text qualifying the status, e.g. "Working prototype · not yet used by real students" */
  statusNote: string;
  categories: ProjectCategory[];
  period?: string;
  context?: string; // e.g. "Internship project · IPABOTS"
  stack: string[]; // tech ids from data/skills.ts
  problem?: string;
  goals?: string[];
  /** What genuinely exists today */
  built?: string[];
  /** What is planned / proposed (concepts & in-development work) */
  planned?: string[];
  implementation?: ProjectSection[];
  challenges?: string[];
  results?: string[];
  /** Up to three short facts shown at the top of the case study. Each must also be stated in results, built or tests. */
  highlights?: { value: string; label: string }[];
  architectureId?: string; // id in data/architectures.ts
  repo?: string; // only real, verified URLs
  /** Automated tests in the repo, counted with pytest --collect-only */
  tests?: number;
  /** Tests run on GitHub Actions on every push: the workflow page */
  ci?: string;
  demo?: string; // only real, verified URLs
  video?: DemoVideo;
  screenshots?: { src: string; alt: string }[];
  visual: VisualVariant;
}

export type VisualVariant =
  | "classroom"
  | "storyboard"
  | "inbox"
  | "query"
  | "traffic"
  | "document"
  | "signal"
  | "scanner"
  | "tickets";

export interface Tech {
  id: string;
  name: string;
  category: SkillCategoryId;
  description: string;
}

export type SkillCategoryId =
  | "generative"
  | "agentic"
  | "automation"
  | "programming"
  | "ml"
  | "backend"
  | "cloud"
  | "analytics";

export interface SkillCategory {
  id: SkillCategoryId;
  code: string;
  label: string;
  blurb: string;
}

export interface TimelineItem {
  id: string;
  period: string;
  kind: "education" | "experience" | "certification" | "project" | "achievement" | "learning";
  title: string;
  org: string;
  summary: string;
  responsibilities?: string[];
  contributions?: string[];
  lessons?: string[];
  tech?: string[]; // tech ids
  projects?: string[]; // project slugs
  /** Still going on: shows a "Current" badge. */
  current?: boolean;
  /** Proof: certificates, verification pages, repositories. Only real URLs or files. */
  links?: { label: string; href: string }[];
}

export interface JourneyPhase {
  id: string;
  code: string;
  label: string;
  years: string;
  note: string;
  /** Id of the first timeline item in this phase. */
  first: string;
}

export interface ArchNode {
  id: string;
  label: string;
  /** stage column (desktop x) and lane row (desktop y). Mobile transposes them. */
  col: number;
  row: number;
  kind?: "io" | "process" | "agent" | "decision" | "human" | "store";
  responsibility: string;
  input: string;
  output: string;
  tech: string[];
}

export interface ArchEdge {
  from: string;
  to: string;
  label?: string;
}

export interface Architecture {
  id: string;
  title: string;
  project?: string; // project slug
  status: "implemented" | "in-development" | "proposed";
  note: string;
  nodes: ArchNode[];
  edges: ArchEdge[];
}

export interface Command {
  id: string;
  label: string;
  group: "Navigate" | "Work" | "Actions";
  hint?: string;
  keywords?: string;
  run: () => void;
}

/* Signal Lab */
export interface PromptLabResult {
  intent: string;
  summary: string;
  steps: string[];
  risks: string[];
  output_format: string;
  confidence: "low" | "medium" | "high";
}

export interface ExtractionField {
  key: string;
  label: string;
  value: string | null;
  confidence: "low" | "medium" | "high";
}

export interface ExtractionResult {
  document_type: string;
  fields: ExtractionField[];
  issues: string[];
  summary: string;
}

export interface LabApiSuccess<T> {
  ok: true;
  live: true;
  provider: string;
  model: string;
  latencyMs: number;
  data: T;
}

export interface LabApiError {
  ok: false;
  code: "not_configured" | "rate_limited" | "invalid_input" | "timeout" | "provider_error" | "bad_output";
  message: string;
  retryAfter?: number;
}
