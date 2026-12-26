/** A closed-by-default part of a case study, so the page leads with results. Native <details>: works without JS. */
export function MoreDetail({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group border-b border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-2xl tracking-tight transition-colors hover:text-signal [&::-webkit-details-marker]:hidden">
        {title}
        <span aria-hidden className="text-concrete transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="pb-8 pt-2">{children}</div>
    </details>
  );
}
