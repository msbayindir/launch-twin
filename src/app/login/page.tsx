"use client";

import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="mx-auto w-full max-w-xl">
      <section className="surface p-8 sm:p-10">
        <span className="label-chip">Demo auth</span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Giriş Yap</h1>
        <p className="mt-2 text-sm text-[var(--ink-1)]">
          Bu ekran mockup amaçlıdır. Gerçek doğrulama akışı bilinçli olarak
          kapalıdır.
        </p>

        <form className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            E-posta
            <input
              type="email"
              placeholder="kurucu@startuplabs.com"
              className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
            />
          </label>
          <label className="block text-sm font-medium">
            Şifre
            <input
              type="password"
              placeholder="••••••••"
              className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
            />
          </label>
          <button
            type="button"
            className="btn-primary w-full"
            onClick={() => window.alert("Demo modunda giriş kapalı.")}
          >
            Giriş Yap
          </button>
        </form>

        <p className="mt-5 text-sm text-[var(--ink-1)]">
          Hesabın yok mu?{" "}
          <Link href="/signup" className="font-semibold text-[var(--ink-0)]">
            Kayıt ol
          </Link>
        </p>
      </section>
    </div>
  );
}
