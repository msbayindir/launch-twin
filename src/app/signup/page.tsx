"use client";

import Link from "next/link";

export default function SignupPage() {
  return (
    <div className="mx-auto w-full max-w-xl">
      <section className="surface p-8 sm:p-10">
        <span className="label-chip">Demo onboarding</span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Hesap Oluştur</h1>
        <p className="mt-2 text-sm text-[var(--ink-1)]">
          Bu ekran yalnızca sunum amaçlıdır. Akış “yalandan giriş” beklentine
          uygun şekilde tasarlandı.
        </p>

        <form className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            Ad Soyad
            <input
              type="text"
              placeholder="Ada Kurucu"
              className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
            />
          </label>
          <label className="block text-sm font-medium">
            Şirket adı
            <input
              type="text"
              placeholder="Launch Labs"
              className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
            />
          </label>
          <label className="block text-sm font-medium">
            E-posta
            <input
              type="email"
              placeholder="hello@launchlabs.ai"
              className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
            />
          </label>
          <button
            type="button"
            className="btn-primary w-full"
            onClick={() => window.alert("Demo modunda kayıt kapalı.")}
          >
            Ücretsiz Başla
          </button>
        </form>

        <p className="mt-5 text-sm text-[var(--ink-1)]">
          Zaten hesabın var mı?{" "}
          <Link href="/login" className="font-semibold text-[var(--ink-0)]">
            Giriş yap
          </Link>
        </p>
      </section>
    </div>
  );
}
