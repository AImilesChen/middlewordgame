import Link from "next/link";

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-[580px] px-4 py-20 text-center sm:px-6">
      <span className="inline-block rounded-lg bg-[#F3F6F4] px-3 py-1 font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-wider text-[#267653]">
        404 · Page Not Found
      </span>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold text-[#172D24] sm:text-4xl">
        That word isn&apos;t in our index
      </h1>
      <p className="mt-3 text-base text-[#4A6359]">
        The page you&apos;re looking for doesn&apos;t exist or has moved. Jump right back into
        today&apos;s Daily puzzle or Unlimited mode.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#267653] px-6 text-sm font-bold text-white transition hover:bg-[#1D5D41]"
        >
          Play Daily Challenge
        </Link>
        <Link
          href="/unlimited"
          className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#172D24] bg-white px-6 text-sm font-bold text-[#172D24] transition hover:bg-[#F3F6F4]"
        >
          Play Unlimited
        </Link>
      </div>
    </section>
  );
}
