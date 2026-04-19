export default function AboutPage() {
  const values = [
    "Kurucunun zamanını geri kazanmak",
    "Marka tutarlılığını launch ve growth boyunca korumak",
    "Tek araç yerine tek akıl yaklaşımı",
  ];

  return (
    <div className="space-y-8">
      <section className="surface p-8 sm:p-10">
        <span className="label-chip">Biz kimiz</span>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">
          Launch Twin ekibi, kurucuların yaşadığı GTM stresini yaşamış insanlardan
          oluşuyor.
        </h1>
        <p className="mt-5 max-w-3xl leading-relaxed text-[var(--ink-1)]">
          Bu mockup; ideathon sunumundaki vizyonu çalışır bir demo hissine
          taşımak için tasarlandı. Odak noktamız: “prompt yazıp tool değiştirmek”
          değil, tek panelde strateji + içerik + görsel + devam eden büyüme
          döngüsü.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {values.map((value) => (
          <article key={value} className="surface p-6">
            <h2 className="text-lg font-semibold">{value}</h2>
          </article>
        ))}
      </section>

      <section className="surface p-8">
        <h2 className="text-2xl font-semibold">Takım profili (demo)</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-black/10 p-5">
            <h3 className="font-semibold">Teknik Kurucu / CTO</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-1)]">
              LLM orkestrasyonu, backend mimarisi, Gemini ve local model pipeline
              deneyimi.
            </p>
          </article>
          <article className="rounded-2xl border border-black/10 p-5">
            <h3 className="font-semibold">Ürün &amp; GTM Kurucusu / CEO</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-1)]">
              Erken aşama dağıtım, Product Hunt lansmanı, içerik ve topluluk
              odaklı büyüme.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
