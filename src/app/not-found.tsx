import Link from "next/link";

export default function NotFound() {
  return (
    <section className="shell flex min-h-[100svh] flex-col justify-center pt-20">
      <p className="label">
        <span className="text-signal">404</span>
      </p>
      <h1 className="mt-6 text-[length:var(--text-giant)] uppercase">
        Page not
        <br />
        <span className="text-signal">found.</span>
      </h1>
      <p className="mt-6 max-w-md text-ash">There is no page at this address.</p>
      <Link href="/" className="btn mt-10 self-start">
        Back to home
      </Link>
    </section>
  );
}
