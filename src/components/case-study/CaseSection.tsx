import { Reveal } from "@/components/animations/Reveal";

/** One numbered case-study section: label rail on the left, content on the right. */
export function CaseSection({ num, title, children }: { num: string; title: string; children: React.ReactNode }) {
  return (
    <Reveal as="section" className="grid gap-6 border-t border-line py-12 md:grid-cols-12 md:gap-6 md:py-16" aria-label={title}>
      <div data-reveal className="md:col-span-3">
        <p className="label">
          <span className="text-signal">{num}</span> / {title}
        </p>
      </div>
      <div data-reveal className="min-w-0 md:col-span-9">
        {children}
      </div>
    </Reveal>
  );
}
