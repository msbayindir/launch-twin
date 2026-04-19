"use client";

import { FormEvent, useMemo, useRef, useState } from "react";

type DemoChannel = "product_hunt" | "linkedin" | "x" | "email";
type AssetStatus = "pending" | "generating" | "ready" | "error";
type TabKey = "launch" | "growth" | "assets";

type LaunchOutput = {
  positioning: string;
  productHunt: {
    tagline: string;
    makerFirstComment: string;
    launchSummary: string;
  };
  linkedin: {
    hook: string;
    postBody: string;
    carouselNarrative: string[];
  };
  x: {
    thread: string[];
  };
  email: {
    subject: string;
    preheader: string;
    body: string;
    cta: string;
  };
};

type GrowthOutput = {
  summary: string;
  kpis: Array<{
    id: string;
    label: string;
    value: string;
    delta: string;
    insight: string;
  }>;
  winningSignals: string[];
  weeklyHypotheses: Array<{
    title: string;
    reason: string;
    experiment: string;
    expectedImpact: string;
  }>;
  nextActions: string[];
  modeCards: Array<{
    mode: "AUTO" | "MANUAL" | "HYBRID";
    title: string;
    description: string;
    recommended: boolean;
  }>;
};

type MockupAsset = {
  id: string;
  title: string;
  channel: DemoChannel;
  type: string;
  aspectRatio: string;
  prompt: string;
  priority: number;
  status: AssetStatus;
  imageDataUrl?: string;
  error?: string;
  model?: string;
};

type MockupApiResponse = {
  launch: LaunchOutput;
  growth: GrowthOutput;
  assets: MockupAsset[];
  progress: {
    generated: number;
    total: number;
    phase: string;
  };
  meta: {
    textModel: string;
    textModelFallbacks: string[];
    imageModelFallbacks: string[];
    channels: DemoChannel[];
    visualTheme: string;
    motifKeywords: string[];
    textError: string | null;
  };
  error?: string;
};

type AssetGenerateResponse = {
  assetId: string;
  channel: string;
  status: AssetStatus;
  imageDataUrl: string | null;
  error: string | null;
  model: string | null;
  errorMessage?: string;
};

const availableChannels = ["Product Hunt", "LinkedIn", "X", "E-posta"];

function normalizeChannelTag(value: string): DemoChannel {
  const lower = value.toLowerCase();
  if (lower.includes("product")) return "product_hunt";
  if (lower.includes("linkedin")) return "linkedin";
  if (lower === "x" || lower.includes("twitter")) return "x";
  return "email";
}

function mapChannelLabel(channel: DemoChannel): string {
  if (channel === "product_hunt") return "Product Hunt";
  if (channel === "linkedin") return "LinkedIn";
  if (channel === "x") return "X";
  return "E-posta";
}

function progressFromAssets(assets: MockupAsset[], phase = "generating-remaining-assets") {
  const generated = assets.filter((asset) => asset.status === "ready").length;
  const total = assets.length;
  return {
    generated,
    total,
    phase: generated === total ? "all-assets-ready" : phase,
  };
}

function ratioStyle(aspectRatio: string): string {
  if (aspectRatio === "4:5") return "aspect-[4/5]";
  if (aspectRatio === "16:9") return "aspect-video";
  return "aspect-square";
}

function statusTone(status: AssetStatus): string {
  if (status === "ready") return "border-emerald-300 bg-emerald-50 text-emerald-800";
  if (status === "generating") return "border-amber-300 bg-amber-50 text-amber-800";
  if (status === "error") return "border-red-300 bg-red-50 text-red-800";
  return "border-zinc-300 bg-zinc-100 text-zinc-700";
}

export default function StudioPage() {
  const [productName, setProductName] = useState("Linear");
  const [productUrl, setProductUrl] = useState("https://linear.app");
  const [audience, setAudience] = useState(
    "10-250 calisan B2B SaaS startup urun ekipleri: CTO, Product Manager, Engineering Manager ve gelistiriciler",
  );
  const [corePromise, setCorePromise] = useState(
    "Yazilim ekiplerinin planlama, issue tracking ve sprint teslimini tek akista hizlandirarak daha az toplanti ile daha cok urun cikarmasini saglar.",
  );
  const [visualDirection, setVisualDirection] = useState(
    "Premium minimal SaaS arayuzu, koyu zemin ve net tipografi, urun dashboard odakli modern kompozisyon",
  );
  const [channels, setChannels] = useState<string[]>([
    "Product Hunt",
    "LinkedIn",
    "X",
    "E-posta",
  ]);

  const [activeTab, setActiveTab] = useState<TabKey>("launch");
  const [selectedLinkedInAssetId, setSelectedLinkedInAssetId] = useState<string | null>(null);
  const [lightboxAssetId, setLightboxAssetId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [queueRunning, setQueueRunning] = useState(false);
  const [regeneratingAssetId, setRegeneratingAssetId] = useState<string | null>(null);
  const [result, setResult] = useState<MockupApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runIdRef = useRef(0);

  const linkedInAssets = useMemo(
    () => result?.assets.filter((asset) => asset.channel === "linkedin") ?? [],
    [result],
  );

  const selectedLinkedInAsset = useMemo(
    () =>
      linkedInAssets.find((asset) => asset.id === selectedLinkedInAssetId) ??
      linkedInAssets[0] ??
      null,
    [linkedInAssets, selectedLinkedInAssetId],
  );

  const lightboxAsset = useMemo(
    () => result?.assets.find((asset) => asset.id === lightboxAssetId) ?? null,
    [result, lightboxAssetId],
  );

  function toggleChannel(channel: string) {
    setChannels((prev) =>
      prev.includes(channel) ? prev.filter((item) => item !== channel) : [...prev, channel],
    );
  }

  async function generateSingleAsset(asset: MockupAsset) {
    const response = await fetch("/api/generate/mockup/asset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assetId: asset.id,
        prompt: asset.prompt,
        aspectRatio: asset.aspectRatio,
        channel: asset.channel,
      }),
    });

    const data = (await response.json()) as AssetGenerateResponse;

    if (!response.ok) {
      throw new Error(data.errorMessage || "Asset generation failed.");
    }

    return data;
  }

  function mergeAssetResult(
    previous: MockupApiResponse,
    assetId: string,
    payload: { status: AssetStatus; imageDataUrl?: string | null; error?: string | null; model?: string | null },
    phase = "generating-remaining-assets",
  ): MockupApiResponse {
    const assets = previous.assets.map((asset) => {
      if (asset.id !== assetId) return asset;
      return {
        ...asset,
        status: payload.status,
        imageDataUrl: payload.imageDataUrl ?? asset.imageDataUrl,
        error: payload.error ?? undefined,
        model: payload.model ?? asset.model,
      };
    });

    return {
      ...previous,
      assets,
      progress: progressFromAssets(assets, phase),
    };
  }

  async function runRemainingQueue(initialRunId: number, assets: MockupAsset[]) {
    const queue = assets
      .filter((asset) => asset.status === "pending")
      .sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));

    if (queue.length === 0) return;

    setQueueRunning(true);
    let cursor = 0;
    let active = 0;

    await new Promise<void>((resolve) => {
      const pump = () => {
        if (runIdRef.current !== initialRunId) {
          resolve();
          return;
        }

        if (cursor >= queue.length && active === 0) {
          resolve();
          return;
        }

        while (active < 2 && cursor < queue.length) {
          const asset = queue[cursor++];
          active += 1;

          setResult((prev) => {
            if (!prev || runIdRef.current !== initialRunId) return prev;
            return mergeAssetResult(prev, asset.id, { status: "generating" });
          });

          generateSingleAsset(asset)
            .then((data) => {
              setResult((prev) => {
                if (!prev || runIdRef.current !== initialRunId) return prev;
                return mergeAssetResult(prev, asset.id, {
                  status: data.status,
                  imageDataUrl: data.imageDataUrl,
                  error: data.error,
                  model: data.model,
                });
              });
            })
            .catch((queueError) => {
              setResult((prev) => {
                if (!prev || runIdRef.current !== initialRunId) return prev;
                return mergeAssetResult(prev, asset.id, {
                  status: "error",
                  error:
                    queueError instanceof Error
                      ? queueError.message
                      : "Unknown generation error",
                });
              });
            })
            .finally(() => {
              active -= 1;
              pump();
            });
        }
      };

      pump();
    });

    setQueueRunning(false);
    setResult((prev) => {
      if (!prev || runIdRef.current !== initialRunId) return prev;
      return {
        ...prev,
        progress: progressFromAssets(prev.assets, "all-assets-ready"),
      };
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError(null);
    setActiveTab("launch");
    setResult(null);
    setQueueRunning(false);

    runIdRef.current += 1;
    const currentRunId = runIdRef.current;

    try {
      const response = await fetch("/api/generate/mockup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName,
          productUrl,
          audience,
          corePromise,
          visualDirection,
          channels: channels.map((channel) => normalizeChannelTag(channel)),
        }),
      });

      const data = (await response.json()) as MockupApiResponse;

      if (!response.ok) {
        throw new Error(data.error || "System generation failed.");
      }

      if (runIdRef.current !== currentRunId) return;

      setResult(data);

      const firstLinkedInAsset = data.assets.find((asset) => asset.channel === "linkedin");
      if (firstLinkedInAsset) {
        setSelectedLinkedInAssetId(firstLinkedInAsset.id);
      }

      await runRemainingQueue(currentRunId, data.assets);
    } catch (requestError) {
      if (runIdRef.current !== currentRunId) return;
      setError(
        requestError instanceof Error ? requestError.message : "Unexpected error occurred.",
      );
    } finally {
      if (runIdRef.current === currentRunId) {
        setLoading(false);
      }
    }
  }

  async function handleRegenerateAsset(assetId: string) {
    if (!result) return;
    const asset = result.assets.find((item) => item.id === assetId);
    if (!asset) return;

    setRegeneratingAssetId(asset.id);
    setResult((prev) => {
      if (!prev) return prev;
      return mergeAssetResult(prev, asset.id, { status: "generating", error: null });
    });

    try {
      const data = await generateSingleAsset(asset);
      setResult((prev) => {
        if (!prev) return prev;
        return mergeAssetResult(prev, asset.id, {
          status: data.status,
          imageDataUrl: data.imageDataUrl,
          error: data.error,
          model: data.model,
        });
      });
    } catch (regenError) {
      setResult((prev) => {
        if (!prev) return prev;
        return mergeAssetResult(prev, asset.id, {
          status: "error",
          error: regenError instanceof Error ? regenError.message : "Regeneration failed.",
        });
      });
    } finally {
      setRegeneratingAssetId(null);
    }
  }

  const launchAssetsByChannel = useMemo(() => {
    if (!result) {
      return {
        productHunt: [] as MockupAsset[],
        linkedin: [] as MockupAsset[],
        x: [] as MockupAsset[],
        email: [] as MockupAsset[],
      };
    }

    return {
      productHunt: result.assets.filter((asset) => asset.channel === "product_hunt"),
      linkedin: result.assets.filter((asset) => asset.channel === "linkedin"),
      x: result.assets.filter((asset) => asset.channel === "x"),
      email: result.assets.filter((asset) => asset.channel === "email"),
    };
  }, [result]);

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: "launch", label: "Launch" },
    { key: "growth", label: "Growth" },
    { key: "assets", label: "Assets Inspector" },
  ];

  return (
    <div className="space-y-8">
      <section className="surface p-8 sm:p-10">
        <span className="label-chip">Gemini full system</span>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">
          Launch Twin V5 Demo Studio
        </h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-[var(--ink-1)]">
          Start Full System ile tek tikta launch + growth paketini olustur.
          Metinler ve kritik gorseller once gelir, kalan assetler arka planda
          asamali tamamlanir.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <form onSubmit={onSubmit} className="surface space-y-4 p-6">
          <h2 className="text-xl font-semibold">Launch Brief</h2>

          <label className="block text-sm font-medium">
            Product Name
            <input
              value={productName}
              onChange={(event) => setProductName(event.target.value)}
              className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
            />
          </label>

          <label className="block text-sm font-medium">
            Product URL
            <input
              value={productUrl}
              onChange={(event) => setProductUrl(event.target.value)}
              className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
            />
          </label>

          <label className="block text-sm font-medium">
            Audience
            <input
              value={audience}
              onChange={(event) => setAudience(event.target.value)}
              className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
            />
          </label>

          <label className="block text-sm font-medium">
            Core Promise
            <textarea
              value={corePromise}
              onChange={(event) => setCorePromise(event.target.value)}
              rows={3}
              className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
            />
          </label>

          <label className="block text-sm font-medium">
            Visual Direction
            <input
              value={visualDirection}
              onChange={(event) => setVisualDirection(event.target.value)}
              className="mt-2 w-full rounded-xl border border-black/15 bg-white px-4 py-3 outline-none transition focus:border-[var(--accent)]"
            />
          </label>

          <fieldset>
            <legend className="text-sm font-medium">Channels</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {availableChannels.map((channel) => {
                const selected = channels.includes(channel);
                return (
                  <button
                    type="button"
                    key={channel}
                    onClick={() => toggleChannel(channel)}
                    className={`rounded-full border px-3 py-2 text-sm transition ${
                      selected
                        ? "border-[var(--accent)] bg-[rgba(15,143,121,0.15)] text-[var(--accent-strong)]"
                        : "border-black/15 bg-white text-[var(--ink-1)]"
                    }`}
                  >
                    {channel}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? "System starting..." : "Start Full System"}
          </button>

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}
        </form>

        <section className="surface space-y-4 p-6">
          <h2 className="text-xl font-semibold">System Status</h2>

          {!result ? (
            <p className="text-sm leading-relaxed text-[var(--ink-1)]">
              Brief&apos;i doldurup Start Full System&apos;e basinca Launch, Growth ve
              Assets Inspector sekmeleri aktif olacak.
            </p>
          ) : (
            <>
              <div className="rounded-2xl border border-black/10 bg-white/80 p-4">
                <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-1)]">
                  Progress
                </p>
                <p className="mt-2 text-2xl font-semibold">
                  {result.progress.generated} / {result.progress.total}
                </p>
                <p className="text-sm text-[var(--ink-1)]">phase: {result.progress.phase}</p>
                <div className="mt-3 h-2 rounded-full bg-black/10">
                  <div
                    className="h-2 rounded-full bg-[var(--accent)]"
                    style={{
                      width: `${Math.max(
                        4,
                        (result.progress.generated / Math.max(1, result.progress.total)) * 100,
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <article className="rounded-2xl border border-black/10 bg-white/80 p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-[var(--ink-1)]">
                    Text Model
                  </p>
                  <p className="mt-1 text-sm font-semibold">{result.meta.textModel}</p>
                </article>
                <article className="rounded-2xl border border-black/10 bg-white/80 p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-[var(--ink-1)]">
                    Queue
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    {queueRunning ? "Generating remaining assets" : "Idle"}
                  </p>
                </article>
              </div>

              <div className="flex flex-wrap gap-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                      activeTab === tab.key
                        ? "border-[var(--accent)] bg-[rgba(15,143,121,0.15)] text-[var(--accent-strong)]"
                        : "border-black/15 bg-white text-[var(--ink-1)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
      </section>

      {result ? (
        <section className="surface p-6 sm:p-8">
          {activeTab === "launch" ? (
            <div className="space-y-8">
              <h2 className="text-2xl font-semibold">Launch Outputs</h2>

              <article className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-black/10 bg-white/85 p-5">
                  <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-1)]">
                    Positioning
                  </p>
                  <p className="mt-2 text-sm leading-relaxed">{result.launch.positioning}</p>
                </div>
                <div className="rounded-2xl border border-black/10 bg-white/85 p-5">
                  <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-1)]">
                    Product Hunt
                  </p>
                  <p className="mt-2 text-sm">
                    <strong>Tagline:</strong> {result.launch.productHunt.tagline}
                  </p>
                  <p className="mt-2 text-sm">
                    <strong>Maker comment:</strong> {result.launch.productHunt.makerFirstComment}
                  </p>
                  <p className="mt-2 text-sm">
                    <strong>Summary:</strong> {result.launch.productHunt.launchSummary}
                  </p>
                </div>
              </article>

              <article className="rounded-2xl border border-black/10 bg-white/85 p-5">
                <h3 className="text-lg font-semibold">LinkedIn Vertical Carousel (8 slides)</h3>
                <p className="mt-1 text-sm text-[var(--ink-1)]">
                  Dikey carousel viewer: filmstrip + buyuk onizleme
                </p>

                <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_220px]">
                  <button
                    type="button"
                    className="w-full text-left"
                    onClick={() => selectedLinkedInAsset?.imageDataUrl && setLightboxAssetId(selectedLinkedInAsset.id)}
                  >
                    <div
                      className={`w-full overflow-hidden rounded-2xl border border-black/10 bg-white ${
                        selectedLinkedInAsset ? ratioStyle(selectedLinkedInAsset.aspectRatio) : "aspect-[4/5]"
                      }`}
                    >
                      {selectedLinkedInAsset?.imageDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={selectedLinkedInAsset.imageDataUrl}
                          alt={selectedLinkedInAsset.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-[var(--ink-1)]">
                          {selectedLinkedInAsset?.status === "generating"
                            ? "Generating slide..."
                            : "Slide preview not ready"}
                        </div>
                      )}
                    </div>
                  </button>

                  <div className="grid max-h-[620px] grid-cols-2 gap-2 overflow-auto lg:grid-cols-1">
                    {linkedInAssets.map((asset) => (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => setSelectedLinkedInAssetId(asset.id)}
                        className={`overflow-hidden rounded-xl border ${
                          selectedLinkedInAsset?.id === asset.id
                            ? "border-[var(--accent)]"
                            : "border-black/10"
                        }`}
                      >
                        <div className={`bg-white ${ratioStyle(asset.aspectRatio)}`}>
                          {asset.imageDataUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={asset.imageDataUrl}
                              alt={asset.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center px-2 text-center text-xs text-[var(--ink-1)]">
                              {asset.status}
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </article>

              <article className="space-y-4">
                <h3 className="text-lg font-semibold">Channel Visual Galleries</h3>

                <div className="grid gap-6 lg:grid-cols-2">
                  <div>
                    <p className="mb-2 text-sm font-semibold">Product Hunt (6)</p>
                    <div className="grid grid-cols-2 gap-3">
                      {launchAssetsByChannel.productHunt.map((asset) => (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => asset.imageDataUrl && setLightboxAssetId(asset.id)}
                          className={`overflow-hidden rounded-xl border border-black/10 bg-white ${ratioStyle(asset.aspectRatio)}`}
                        >
                          {asset.imageDataUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={asset.imageDataUrl} alt={asset.title} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-[var(--ink-1)]">
                              {asset.status}
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-sm font-semibold">X Thread Visuals (4)</p>
                    <div className="grid grid-cols-2 gap-3">
                      {launchAssetsByChannel.x.map((asset) => (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => asset.imageDataUrl && setLightboxAssetId(asset.id)}
                          className={`overflow-hidden rounded-xl border border-black/10 bg-white ${ratioStyle(asset.aspectRatio)}`}
                        >
                          {asset.imageDataUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={asset.imageDataUrl} alt={asset.title} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-[var(--ink-1)]">
                              {asset.status}
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-sm font-semibold">Email Hero</p>
                  {launchAssetsByChannel.email[0] ? (
                    <button
                      type="button"
                      onClick={() => launchAssetsByChannel.email[0].imageDataUrl && setLightboxAssetId(launchAssetsByChannel.email[0].id)}
                      className={`overflow-hidden rounded-xl border border-black/10 bg-white ${ratioStyle(launchAssetsByChannel.email[0].aspectRatio)}`}
                    >
                      {launchAssetsByChannel.email[0].imageDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={launchAssetsByChannel.email[0].imageDataUrl}
                          alt={launchAssetsByChannel.email[0].title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-[var(--ink-1)]">
                          {launchAssetsByChannel.email[0].status}
                        </div>
                      )}
                    </button>
                  ) : null}
                </div>
              </article>

              <article className="grid gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-black/10 bg-white/85 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-1)]">
                    LinkedIn Hook
                  </p>
                  <p className="mt-2 text-sm">{result.launch.linkedin.hook}</p>
                </div>
                <div className="rounded-2xl border border-black/10 bg-white/85 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-1)]">
                    Email Subject + Preheader
                  </p>
                  <p className="mt-2 text-sm">
                    {result.launch.email.subject}
                    <br />
                    <span className="text-[var(--ink-1)]">{result.launch.email.preheader}</span>
                  </p>
                </div>
                <div className="rounded-2xl border border-black/10 bg-white/85 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-1)]">
                    X Thread Outline
                  </p>
                  <p className="mt-2 text-sm">{result.launch.x.thread.join("  •  ")}</p>
                </div>
              </article>
            </div>
          ) : null}

          {activeTab === "growth" ? (
            <div className="space-y-8">
              <h2 className="text-2xl font-semibold">Growth Weekly Loop</h2>

              <article className="rounded-2xl border border-black/10 bg-white/85 p-5">
                <p className="text-sm leading-relaxed text-[var(--ink-0)]">{result.growth.summary}</p>
              </article>

              <article>
                <h3 className="mb-3 text-lg font-semibold">Post-launch KPI Panel</h3>
                <div className="grid gap-3 md:grid-cols-3">
                  {result.growth.kpis.map((kpi) => (
                    <div key={kpi.id} className="rounded-2xl border border-black/10 bg-white/85 p-4">
                      <p className="text-xs uppercase tracking-wider text-[var(--ink-1)]">{kpi.label}</p>
                      <p className="mt-2 text-2xl font-semibold">{kpi.value}</p>
                      <p className="text-sm font-medium text-emerald-700">{kpi.delta}</p>
                      <p className="mt-2 text-xs text-[var(--ink-1)]">{kpi.insight}</p>
                    </div>
                  ))}
                </div>
              </article>

              <article className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-black/10 bg-white/85 p-5">
                  <h3 className="text-lg font-semibold">Winning Signals</h3>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--ink-1)]">
                    {result.growth.winningSignals.map((signal) => (
                      <li key={signal}>• {signal}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-black/10 bg-white/85 p-5">
                  <h3 className="text-lg font-semibold">Next Actions</h3>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--ink-1)]">
                    {result.growth.nextActions.map((action) => (
                      <li key={action}>• {action}</li>
                    ))}
                  </ul>
                </div>
              </article>

              <article>
                <h3 className="mb-3 text-lg font-semibold">Weekly Hypotheses</h3>
                <div className="grid gap-3 lg:grid-cols-3">
                  {result.growth.weeklyHypotheses.map((hypothesis) => (
                    <div key={hypothesis.title} className="rounded-2xl border border-black/10 bg-white/85 p-4">
                      <p className="text-sm font-semibold">{hypothesis.title}</p>
                      <p className="mt-2 text-xs text-[var(--ink-1)]">Reason: {hypothesis.reason}</p>
                      <p className="mt-2 text-xs text-[var(--ink-1)]">
                        Experiment: {hypothesis.experiment}
                      </p>
                      <p className="mt-2 text-xs font-medium text-emerald-700">
                        Expected: {hypothesis.expectedImpact}
                      </p>
                    </div>
                  ))}
                </div>
              </article>

              <article>
                <h3 className="mb-3 text-lg font-semibold">Mode Selector</h3>
                <div className="grid gap-3 md:grid-cols-3">
                  {result.growth.modeCards.map((mode) => (
                    <div
                      key={mode.mode}
                      className={`rounded-2xl border p-4 ${
                        mode.recommended
                          ? "border-[var(--accent)] bg-[rgba(15,143,121,0.12)]"
                          : "border-black/10 bg-white/85"
                      }`}
                    >
                      <p className="text-xs uppercase tracking-wider text-[var(--ink-1)]">{mode.mode}</p>
                      <p className="mt-1 text-sm font-semibold">{mode.title}</p>
                      <p className="mt-2 text-xs text-[var(--ink-1)]">{mode.description}</p>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          ) : null}

          {activeTab === "assets" ? (
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold">Assets Inspector</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {(["product_hunt", "linkedin", "x", "email"] as DemoChannel[]).map((channel) => {
                  const list = result.assets.filter((asset) => asset.channel === channel);
                  const ready = list.filter((asset) => asset.status === "ready").length;
                  return (
                    <article key={channel} className="rounded-2xl border border-black/10 bg-white/85 p-4">
                      <p className="text-xs uppercase tracking-wider text-[var(--ink-1)]">
                        {mapChannelLabel(channel)}
                      </p>
                      <p className="mt-2 text-xl font-semibold">
                        {ready}/{list.length}
                      </p>
                    </article>
                  );
                })}
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                {result.assets.map((asset) => (
                  <article key={asset.id} className="rounded-2xl border border-black/10 bg-white/85 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{asset.title}</p>
                        <p className="text-xs text-[var(--ink-1)]">
                          {mapChannelLabel(asset.channel)} • {asset.aspectRatio} • {asset.id}
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-2 py-1 text-xs font-medium ${statusTone(asset.status)}`}
                      >
                        {asset.status}
                      </span>
                    </div>

                    <div className={`mt-3 overflow-hidden rounded-xl border border-black/10 bg-white ${ratioStyle(asset.aspectRatio)}`}>
                      {asset.imageDataUrl ? (
                        <button
                          type="button"
                          className="h-full w-full"
                          onClick={() => setLightboxAssetId(asset.id)}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={asset.imageDataUrl} alt={asset.title} className="h-full w-full object-cover" />
                        </button>
                      ) : (
                        <div className="flex h-full items-center justify-center px-4 text-center text-xs text-[var(--ink-1)]">
                          {asset.error ? `Error: ${asset.error}` : "Preview not ready"}
                        </div>
                      )}
                    </div>

                    <p className="mt-3 line-clamp-3 text-xs text-[var(--ink-1)]">{asset.prompt}</p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleRegenerateAsset(asset.id)}
                        disabled={regeneratingAssetId === asset.id}
                        className="btn-secondary px-3 py-2 text-xs"
                      >
                        {regeneratingAssetId === asset.id ? "Regenerating..." : "Regenerate"}
                      </button>
                      {asset.model ? (
                        <span className="rounded-full border border-black/10 bg-white px-2 py-1 text-xs text-[var(--ink-1)]">
                          model: {asset.model}
                        </span>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {lightboxAsset?.imageDataUrl ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6">
          <button
            type="button"
            className="absolute right-6 top-6 rounded-full bg-white/90 px-3 py-2 text-sm font-semibold"
            onClick={() => setLightboxAssetId(null)}
          >
            Close
          </button>
          <div className="max-h-[90vh] max-w-6xl overflow-hidden rounded-2xl border border-white/20 bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxAsset.imageDataUrl}
              alt={lightboxAsset.title}
              className="max-h-[90vh] w-auto max-w-[90vw] object-contain"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
