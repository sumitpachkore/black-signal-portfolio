/* Source of truth: SumitPachkore_RESUME.pdf (Nov 2026).
   Do not add anything here that is not verifiable from the resume or real project files. */

export const profile = {
  name: "Sumit Pachkore",
  brand: "Sumit Pachkore",
  tagline: "THINK IN SYSTEMS. BUILD WHAT'S NEXT.",
  roles: ["AI Engineer", "Generative AI Developer", "Agentic AI & Workflow Automation Developer"],
  location: "Pune, Maharashtra, India",
  email: "sumitpachkore@gmail.com",
  linkedin: "https://www.linkedin.com/in/sumit-pachkore-685b9228a",
  // From the git remote of the user's own ssc-platform repository.
  github: "https://github.com/sumitpachkore",
  resume: "/resume/Sumit-Pachkore-Resume.pdf",
  languages: ["English", "Hindi", "Marathi", "Japanese"],
  summary:
    "Final-year B.Tech Computer Science student specialising in Artificial Intelligence and Analytics, with hands-on experience building LLM-powered multi-agent workflows in n8n, ML pipelines on Google Cloud Vertex AI and AI-assisted security tools.",
} as const;

/** Canonical origin. Falls back to Vercel's production domain, then localhost; a malformed value never breaks the build. */
export const siteUrl = (() => {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/[^!-~]/g, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  for (const c of [raw, vercel && `https://${vercel}`]) {
    if (!c) continue;
    try {
      return new URL(c).origin;
    } catch {}
  }
  return "http://localhost:3000";
})();

export const sections = [
  { id: "top", code: "00", label: "Home" },
  { id: "work", code: "01", label: "Projects" },
  { id: "about", code: "02", label: "About" },
  { id: "capabilities", code: "03", label: "Skills" },
  { id: "under-the-hood", code: "04", label: "How they work" },
  { id: "lab", code: "05", label: "Try it" },
  { id: "journey", code: "06", label: "Experience" },
  { id: "contact", code: "07", label: "Contact" },
] as const;

export type SectionId = (typeof sections)[number]["id"];
