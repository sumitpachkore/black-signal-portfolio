import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { projectBySlug, projects, statusMeta } from "@/data/projects";
import { architectureById } from "@/data/architectures";
import { techById } from "@/data/skills";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ProjectVisual } from "@/components/projects/ProjectVisual";
import { CaseSection } from "@/components/case-study/CaseSection";
import { DemoVideo } from "@/components/case-study/DemoVideo";
import { MoreDetail } from "@/components/case-study/MoreDetail";
import { CaseArchitecture } from "@/components/case-study/CaseArchitecture";
import { MaskHeading, MaskImage, Reveal } from "@/components/animations/Reveal";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projectBySlug[slug];
  if (!p) return {};
  const title = `${p.title}${p.status === "concept" ? " (concept)" : ""}`;
  // Setting openGraph here replaces the layout's, so the site's preview image has to be named again.
  const images = [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Sumit Pachkore, AI Engineer" }];
  return {
    title,
    description: p.summary,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: `${title} · Sumit Pachkore`, description: p.summary, url: `/work/${p.slug}`, type: "article", images },
    twitter: { card: "summary_large_image", title: `${title} · Sumit Pachkore`, description: p.summary, images },
  };
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projectBySlug[slug];
  if (!p) notFound();

  const idx = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(idx + 1) % projects.length];
  const arch = p.architectureId ? architectureById[p.architectureId] : undefined;

  // The first screenshot is the lead image, unless a video takes that place.
  const shots = p.screenshots?.slice(p.video ? 0 : 1) ?? [];

  // Section numbering only counts sections that actually render.
  let n = 0;
  const num = () => String(++n).padStart(2, "0");

  return (
    <article className="pb-16 pt-24 md:pt-32">
      <header className="shell">
        <Link href="/#work" className="label inline-flex items-center gap-2 hover:text-signal">
          <ArrowLeft size={13} aria-hidden /> All work
        </Link>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line pb-4">
          <span className="label text-signal">Project {p.index}</span>
          <StatusBadge status={p.status} />
          {p.context && <span className="label">{p.context}</span>}
          {p.period && <span className="label">{p.period}</span>}
        </div>

        <MaskHeading as="h1" lines={[p.title]} className="mt-10 max-w-[18ch] text-[length:var(--text-giant)] uppercase" />
        <Reveal className="mt-10 grid gap-8 md:grid-cols-12">
          <p data-reveal className="text-pretty font-display text-[clamp(1.3rem,2.2vw,2rem)] leading-[1.2] tracking-[-0.015em] md:col-span-7">
            {p.summary}
          </p>
          <div data-reveal className="md:col-span-4 md:col-start-9">
            <div className={p.status === "completed" ? "border-l-2 border-signal pl-4" : "border-l-2 border-bone pl-4"}>
              <p className="label label-strong">Status · {statusMeta[p.status].label}</p>
              <p className="mt-2 text-sm leading-relaxed text-ash">{p.statusNote}</p>
            </div>
            {(p.repo || p.demo) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {p.demo && (
                  <a href={p.demo} target="_blank" rel="noopener" className="btn btn-solid">
                    Live demo <ArrowUpRight size={14} aria-hidden />
                  </a>
                )}
                {p.repo && (
                  <a href={p.repo} target="_blank" rel="noopener" className="btn">
                    Code on GitHub <ArrowUpRight size={14} aria-hidden />
                  </a>
                )}
              </div>
            )}
          </div>
        </Reveal>

        {p.highlights?.length ? (
          <dl className="mt-14 grid border-l border-t border-line sm:grid-cols-3">
            {p.highlights.map((h) => (
              <div key={h.value} className="flex flex-col-reverse justify-end border-b border-r border-line p-5">
                <dt className="mt-2 text-sm leading-relaxed text-ash">{h.label}</dt>
                <dd className="font-display text-[clamp(1.5rem,2.6vw,2.25rem)] leading-none tracking-tight text-bone">{h.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </header>

      <MaskImage className="shell mt-16 md:mt-24">
        {p.video ? (
          <DemoVideo video={p.video} title={p.title} />
        ) : (
        <div className="border border-line">
          {p.screenshots?.length ? (
            // Real screenshots replace the illustration when they exist.
            <img src={p.screenshots[0].src} alt={p.screenshots[0].alt} className="h-auto w-full" />
          ) : (
            <ProjectVisual variant={p.visual} title={p.title} />
          )}
        </div>
        )}
      </MaskImage>

      <div className="shell mt-20 md:mt-32">
        {p.problem && (
          <CaseSection num={num()} title="Problem">
            <p className="max-w-3xl text-pretty text-lg leading-relaxed text-ash">{p.problem}</p>
          </CaseSection>
        )}

        {p.results?.length ? (
          <CaseSection num={num()} title="Results">
            <ul className="space-y-3">
              {p.results.map((r) => (
                <li key={r} className="font-display text-2xl leading-snug tracking-tight text-bone">
                  {r}
                </li>
              ))}
            </ul>
          </CaseSection>
        ) : null}

        {shots.length > 0 && (
          <CaseSection num={num()} title="Screenshots">
            <div className="grid gap-4 md:grid-cols-2">
              {shots.map((s) => (
                <img key={s.src} src={s.src} alt={s.alt} loading="lazy" className="h-auto w-full border border-line" />
              ))}
            </div>
          </CaseSection>
        )}

        {p.built?.length ? (
          <CaseSection num={num()} title={p.status === "completed" ? "What was built" : "What exists today"}>
            <ul className="space-y-3">
              {p.built.map((b) => (
                <li key={b} className="flex gap-4 border-b border-line pb-3 text-bone">
                  <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 bg-signal" />
                  {b}
                </li>
              ))}
            </ul>
          </CaseSection>
        ) : null}

        {p.planned?.length ? (
          <CaseSection num={num()} title={p.status === "concept" ? "Proposed scope (not built)" : p.status === "completed" ? "What I'd do next" : "Planned next"}>
            {p.status === "concept" && <p className="label mb-5">Concept: everything below is planned and not yet implemented.</p>}
            <ul className="space-y-3">
              {p.planned.map((b) => (
                <li key={b} className="flex gap-4 border-b border-line pb-3 text-ash">
                  <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 border border-concrete" />
                  {b}
                </li>
              ))}
            </ul>
          </CaseSection>
        ) : null}

        {arch && (
          <CaseSection num={num()} title={arch.status === "proposed" ? "Architecture (proposed)" : "Architecture"}>
            <p className="mb-6 max-w-3xl text-sm text-concrete">{arch.note}</p>
            <CaseArchitecture id={arch.id} />
          </CaseSection>
        )}

        <CaseSection num={num()} title="More detail">
          <div className="border-t border-line">
        {p.goals?.length ? (
          <MoreDetail title="Goals">
            <ol className="grid border-l border-t border-line sm:grid-cols-2">
              {p.goals.map((g, i) => (
                <li key={g} className="border-b border-r border-line p-5">
                  <span className="label text-signal">G{i + 1}</span>
                  <p className="mt-2 text-bone">{g}</p>
                </li>
              ))}
            </ol>
          </MoreDetail>
        ) : null}
        {p.implementation?.length ? (
          <MoreDetail title="Implementation">
            <div className="grid gap-10 md:grid-cols-2">
              {p.implementation.map((s) => (
                <div key={s.heading}>
                  <h3 className="font-display text-2xl leading-tight tracking-tight">{s.heading}</h3>
                  {s.body && <p className="mt-3 text-pretty leading-relaxed text-ash">{s.body}</p>}
                  {s.points && (
                    <ul className="mt-3 space-y-1 text-ash">
                      {s.points.map((pt) => (
                        <li key={pt}>— {pt}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </MoreDetail>
        ) : null}
        {p.challenges?.length ? (
          <MoreDetail title="Challenges">
            <ul className="space-y-3">
              {p.challenges.map((c) => (
                <li key={c} className="flex gap-4 text-ash">
                  <span className="label pt-1 text-signal">!</span>
                  {c}
                </li>
              ))}
            </ul>
          </MoreDetail>
        ) : null}
        <MoreDetail title="Technology">
          <ul className="grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {p.stack.map((s) => {
              const t = techById[s];
              return (
                <li key={s} className="border-b border-r border-line p-5">
                  <p className="font-display text-xl tracking-tight text-bone">{t?.name ?? s}</p>
                  {t && <p className="mt-2 text-sm leading-relaxed text-ash">{t.description}</p>}
                </li>
              );
            })}
          </ul>
        </MoreDetail>
          </div>
        </CaseSection>
      </div>

      {/* Next project */}
      <nav aria-label="Next project" className="shell mt-24 md:mt-40">
        <Link href={`/work/${next.slug}`} className="group block border-t border-line pt-8" data-cursor="Next">
          <span className="label">Next project · {next.index}</span>
          <span className="mt-4 flex items-end justify-between gap-6">
            <span className="font-display text-[length:var(--text-huge)] leading-[0.9] tracking-[-0.04em] transition-colors group-hover:text-signal">{next.title}</span>
            <ArrowUpRight className="mb-2 h-10 w-10 shrink-0 text-concrete transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-signal" aria-hidden />
          </span>
          <span className="mt-4 block">
            <StatusBadge status={next.status} />
          </span>
        </Link>
      </nav>
    </article>
  );
}
