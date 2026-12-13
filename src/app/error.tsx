"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="shell flex min-h-[100svh] flex-col justify-center pt-20">
      <p className="label">
        <span className="text-alert">Error</span>
      </p>
      <h1 className="mt-6 text-[length:var(--text-huge)] uppercase">Something went wrong.</h1>
      <p className="mt-6 max-w-md text-ash">The page hit an unexpected error. Try again, or go back to the home page.</p>
      <div className="mt-10 flex gap-3">
        <button type="button" onClick={reset} className="btn btn-solid">
          Try again
        </button>
        <a href="/" className="btn">
          Home
        </a>
      </div>
    </section>
  );
}
