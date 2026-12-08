import Link from "next/link";

export default function NotFound() {
  return (
    <section className="shell flex min-h-[100svh] flex-col justify-center pt-20">
      <p className="label">
        <span className="text-signal">[404]</span> No signal
      </p>
      <h1 className="mt-6 text-[length:var(--text-giant)] uppercase">
        Lost the
        <br />
        <span className="text-signal">signal.</span>
      </h1>
      <p className="mt-6 max-w-md text-ash">This route doesn&apos;t exist. Press / to open the command palette, or head back.</p>
      <Link href="/" className="btn mt-10 self-start">
        Back to index
      </Link>
    </section>
  );
}
