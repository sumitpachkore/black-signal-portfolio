import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter, Space_Grotesk } from "next/font/google";
import "@/styles/globals.css";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { profile, siteUrl } from "@/data/profile";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap", weight: "variable" });
const body = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], variable: "--font-plex-mono", display: "swap", weight: ["400", "500"] });

const description =
  "AI engineer and final-year B.Tech student in Pune. I build AI agents, invoice-reading tools, traffic computer vision and n8n workflows, with public code.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Sumit Pachkore · AI Engineer", template: "%s · Sumit Pachkore" },
  description,
  applicationName: "Sumit Pachkore",
  authors: [{ name: profile.name, url: profile.linkedin }],
  creator: profile.name,
  keywords: ["AI Engineer", "Generative AI", "Agentic AI", "AI Agents", "Document AI", "Computer Vision", "Workflow Automation", "n8n", "LLM", "Machine Learning", "Sumit Pachkore", "Pune"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Sumit Pachkore",
    title: "Sumit Pachkore · AI Engineer",
    description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: "Sumit Pachkore · AI Engineer", description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

/* Runs before paint: decides how the intro plays, and guarantees nothing stays hidden if JS fails later. */
const boot = `(function(){var d=document.documentElement;d.classList.add('js');window.__bsIntroDone=true;var m='play';try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)m='skip';else if(sessionStorage.getItem('bs-intro')||location.hash)m='seen';else if(localStorage.getItem('bs-intro'))m='short';}catch(e){m='skip'}d.setAttribute('data-intro',m);d.setAttribute('data-hero-pending','');setTimeout(function(){d.removeAttribute('data-hero-pending')},3200)})();`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "AI Engineer",
  url: siteUrl,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Pune", addressRegion: "Maharashtra", addressCountry: "IN" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "MIT Art, Design and Technology University" },
  knowsAbout: ["Generative AI", "Agentic AI", "Workflow automation", "Machine learning", "Computer vision", "Prompt engineering"],
  sameAs: [profile.linkedin, profile.github],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-signal focus:px-4 focus:py-3 focus:font-mono focus:text-xs focus:uppercase focus:text-obsidian">
          Skip to content
        </a>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
