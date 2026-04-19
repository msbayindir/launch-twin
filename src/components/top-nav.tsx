import Link from "next/link";

const links = [
  { href: "/studio", label: "Studio" },
  { href: "/biz-kimiz", label: "Biz Kimiz" },
  { href: "/login", label: "Giriş" },
  { href: "/signup", label: "Kayıt Ol" },
];

export function TopNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-10">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--ink-0)] text-sm font-bold text-white">
            LT
          </span>
          <div>
            <p className="text-sm font-semibold tracking-tight">Launch Twin</p>
            <p className="font-mono text-[11px] text-[var(--ink-1)]">
              Gemini-native GTM copilot
            </p>
          </div>
        </Link>
        <nav className="flex items-center gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-[var(--ink-1)] transition hover:bg-black/5 hover:text-[var(--ink-0)]"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
