import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--line)] bg-white/70">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
        <p className="text-sm text-[var(--ink-1)]">
          Launch Twin mockup • Next.js + Gemini API + NanoBanana image flow
        </p>
        <div className="flex items-center gap-4 text-sm font-medium text-[var(--ink-1)]">
          <Link href="/studio" className="hover:text-[var(--ink-0)]">
            Studio
          </Link>
          <Link href="/biz-kimiz" className="hover:text-[var(--ink-0)]">
            Biz Kimiz
          </Link>
          <Link href="/signup" className="hover:text-[var(--ink-0)]">
            Demo Başla
          </Link>
        </div>
      </div>
    </footer>
  );
}
