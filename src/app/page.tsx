import Link from "next/link";

export default function Home() {
  const features = [
    {
      title: "Launch Modu",
      description:
        "Tek brief ile Product Hunt görselleri, tagline, maker yorumu ve sosyal içerik üretimi.",
    },
    {
      title: "Growth Modu",
      description:
        "Lansman sonrası haftalık hipotez + içerik + ölçüm döngüsüyle sürekli momentum.",
    },
    {
      title: "Gemini + NanoBanana",
      description:
        "Gemini reasoning ile strateji, NanoBanana akışı ile görsel üretimi aynı panelde.",
    },
  ];

  const metrics = [
    { label: "Hazırlık Süresi", value: "50-120s → 2-4saat" },
    { label: "Bütçe Tasarrufu", value: "%90+" },
    { label: "İlk Draft", value: "25 dakika" },
  ];

  return (
    <div className="space-y-10">
      <section className="surface fade-in overflow-hidden p-8 sm:p-12">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <span className="label-chip">AI-native launch system</span>
            <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Launch Twin ile startup lansmanını saatler içinde üret, haftalarca
              değil.
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-[var(--ink-1)]">
              Mockup bu: Next.js üstünde, Gemini API ile strateji ve kopya,
              NanoBanana akışıyla görsel. Launch ve Growth tek panelde.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/studio" className="btn-primary">
                Studio&apos;yu Aç
              </Link>
              <Link href="/signup" className="btn-secondary">
                Demo Hesap Oluştur
              </Link>
            </div>
          </div>
          <div className="surface grid grid-cols-1 gap-3 p-4">
            {metrics.map((metric) => (
              <article key={metric.label} className="rounded-2xl border border-black/10 p-4">
                <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-1)]">
                  {metric.label}
                </p>
                <p className="mt-2 text-xl font-semibold">{metric.value}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {features.map((feature) => (
          <article key={feature.title} className="surface p-6">
            <h2 className="text-xl font-semibold">{feature.title}</h2>
            <p className="mt-3 leading-relaxed text-[var(--ink-1)]">
              {feature.description}
            </p>
          </article>
        ))}
      </section>

      <section className="surface p-8 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <p className="label-chip">Nasıl çalışır</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight">
              5 adımda Launch Twin akışı
            </h2>
            <ul className="mt-5 space-y-3 text-[var(--ink-1)]">
              <li>1. Ürün URL + rakip URL + hedef kanallar girilir.</li>
              <li>2. Gemini positioning ve marka yönünü üretir.</li>
              <li>3. Launch paketi otomatik üretilir.</li>
              <li>4. Kurucu son rötuşları verir.</li>
              <li>5. Yayına hazır dosyalar tek yerden alınır.</li>
            </ul>
          </div>
          <article className="rounded-3xl border border-black/10 bg-white/85 p-6">
            <h3 className="text-xl font-semibold">Mockup Stüdyosu</h3>
            <p className="mt-3 leading-relaxed text-[var(--ink-1)]">
              Studio ekranında kısa bir brief girip gerçek Gemini çağrısı
              alacaksın. Sonuç: Product Hunt tagline + ilk yorum + LinkedIn hook
              + mail konu satırı + hero görsel.
            </p>
            <Link href="/studio" className="btn-primary mt-6">
              Gemini ile üret
            </Link>
          </article>
        </div>
      </section>
    </div>
  );
}
