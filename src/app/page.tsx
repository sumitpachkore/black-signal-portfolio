import { Loader } from "@/components/loader/Loader";
import { Hero } from "@/components/hero/Hero";
import { About } from "@/components/about/About";
import { Capabilities } from "@/components/skills/Capabilities";
import { SelectedWork } from "@/components/projects/SelectedWork";
import { UnderTheHood } from "@/components/architecture/UnderTheHood";
import { SignalLab } from "@/components/playground/SignalLab";
import { Journey } from "@/components/timeline/Journey";
import { Contact } from "@/components/contact/Contact";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { HashScroll } from "@/components/navigation/HashScroll";
import { Suspense } from "react";

/* Each section sits in its own Suspense boundary so React hydrates them as separate,
   interruptible chunks instead of one long main-thread task (better TBT / INP). */
export default function Home() {
  return (
    <>
      <Loader />
      <HashScroll />
      <Hero />
      <Suspense>
        <ErrorBoundary label="Selected work">
          <SelectedWork />
        </ErrorBoundary>
      </Suspense>
      <Suspense>
        <About />
      </Suspense>
      <Suspense>
        <ErrorBoundary label="Capabilities">
          <Capabilities />
        </ErrorBoundary>
      </Suspense>
      <Suspense>
        <ErrorBoundary label="Architecture explorer">
          <UnderTheHood />
        </ErrorBoundary>
      </Suspense>
      <Suspense>
        <SignalLab />
      </Suspense>
      <Suspense>
        <Journey />
      </Suspense>
      <Suspense>
        <Contact />
      </Suspense>
    </>
  );
}
