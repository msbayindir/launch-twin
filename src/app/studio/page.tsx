"use client";

import { useMemo, useRef, useState } from "react";

type DemoChannel = "product_hunt" | "linkedin" | "x" | "email" | "partnership";
type AssetStatus = "pending" | "generating" | "ready" | "error";
type Stage = "launch" | "growth" | "partnership";
type StageStatus = "idle" | "running" | "done" | "error";
type TabKey = "launch" | "growth" | "partnership" | "assets";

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

type PartnershipOutput = {
  suggestedPartner: {
    company: string;
    whyFit: string;
    partnershipModel: string;
  };
  launchCompanyPitch: string[];
  jointValueProps: string[];
  meetingFlow: string[];
  objectionHandling: string[];
  visualConcepts: Array<{
    title: string;
    goal: string;
    sceneBrief: string;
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

type MetaInfo = {
  textModel: string;
  textModelFallbacks: string[];
  imageModelFallbacks: string[];
  channels: DemoChannel[];
  visualTheme: string;
  motifKeywords: string[];
  textError: string | null;
};

type StageApiResponse = {
  stage: Stage | "all";
  launch: LaunchOutput | null;
  growth: GrowthOutput | null;
  partnership: PartnershipOutput | null;
  assets: MockupAsset[];
  progress: {
    generated: number;
    total: number;
    phase: string;
  };
  meta: MetaInfo;
  error?: string;
};

type AssetGenerateResponse = {
  assetId: string;
  status: AssetStatus;
  imageDataUrl: string | null;
  error: string | null;
  model: string | null;
  errorMessage?: string;
};

type StageState = Record<Stage, StageStatus>;

type SystemState = {
  launch: LaunchOutput | null;
  growth: GrowthOutput | null;
  partnership: PartnershipOutput | null;
  assets: MockupAsset[];
  meta: MetaInfo | null;
};

const availableChannels = ["Product Hunt", "LinkedIn", "X", "E-posta", "Partnership"];

function normalizeChannelTag(value: string): DemoChannel {
  const lower = value.toLowerCase();
  if (lower.includes("product")) return "product_hunt";
  if (lower.includes("linkedin")) return "linkedin";
  if (lower === "x" || lower.includes("twitter")) return "x";
  if (lower.includes("partner")) return "partnership";
  return "email";
}

function mapChannelLabel(channel: DemoChannel): string {
  if (channel === "product_hunt") return "Product Hunt";
  if (channel === "linkedin") return "LinkedIn";
  if (channel === "x") return "X";
  if (channel === "partnership") return "Partnership";
  return "E-posta";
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

function stageTone(status: StageStatus): string {
  if (status === "done") return "border-emerald-300 bg-emerald-50 text-emerald-800";
  if (status === "running") return "border-amber-300 bg-amber-50 text-amber-800";
  if (status === "error") return "border-red-300 bg-red-50 text-red-800";
  return "border-zinc-300 bg-zinc-100 text-zinc-700";
}

function computeProgress(assets: MockupAsset[]) {
  const total = assets.length;
  const generated = assets.filter((asset) => asset.status === "ready").length;
  return {
    generated,
    total,
    phase: total > 0 && generated === total ? "all-assets-ready" : "staged-generation",
  };
}

function mergeAssets(current: MockupAsset[], incoming: MockupAsset[]): MockupAsset[] {
  const map = new Map<string, MockupAsset>();
  for (const item of current) map.set(item.id, item);
  for (const item of incoming) {
    const prev = map.get(item.id);
    map.set(item.id, prev ? { ...prev, ...item } : item);
  }
  return Array.from(map.values()).sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));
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
  const [channels, setChannels] = useState<string[]>(availableChannels);

  const [activeTab, setActiveTab] = useState<TabKey>("launch");
  const [selectedLinkedInAssetId, setSelectedLinkedInAssetId] = useState<string | null>(null);
  const [lightboxAssetId, setLightboxAssetId] = useState<string | null>(null);

  const [stageState, setStageState] = useState<StageState>({
    launch: "idle",
    growth: "idle",
    partnership: "idle",
  });
  const [runningFullSequence, setRunningFullSequence] = useState(false);
  const [queueRunning, setQueueRunning] = useState(false);
  const [regeneratingAssetId, setRegeneratingAssetId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [system, setSystem] = useState<SystemState>({
    launch: null,
    growth: null,
    partnership: null,
    assets: [],
    meta: null,
  });

  const runIdRef = useRef(0);

  const progress = useMemo(() => computeProgress(system.assets), [system.assets]);

  const linkedInAssets = useMemo(
    () => system.assets.filter((asset) => asset.channel === "linkedin"),
    [system.assets],
  );

  const selectedLinkedInAsset = useMemo(
    () =>
      linkedInAssets.find((asset) => asset.id === selectedLinkedInAssetId) ??
      linkedInAssets[0] ??
      null,
    [linkedInAssets, selectedLinkedInAssetId],
  );

  const lightboxAsset = useMemo(
    () => system.assets.find((asset) => asset.id === lightboxAssetId) ?? null,
    [system.assets, lightboxAssetId],
  );

  const assetsByChannel = useMemo(() => {
    const base = {
      productHunt: [] as MockupAsset[],
      linkedin: [] as MockupAsset[],
      x: [] as MockupAsset[],
      email: [] as MockupAsset[],
      partnership: [] as MockupAsset[],
    };

    for (const asset of system.assets) {
      if (asset.channel === "product_hunt") base.productHunt.push(asset);
      if (asset.channel === "linkedin") base.linkedin.push(asset);
      if (asset.channel === "x") base.x.push(asset);
      if (asset.channel === "email") base.email.push(asset);
      if (asset.channel === "partnership") base.partnership.push(asset);
    }

    return base;
  }, [system.assets]);

  function toggleChannel(channel: string) {
    setChannels((prev) =>
      prev.includes(channel) ? prev.filter((item) => item !== channel) : [...prev, channel],
    );
  }

  function resetSystem() {
    runIdRef.current += 1;
    setError(null);
    setQueueRunning(false);
    setRegeneratingAssetId(null);
    setStageState({ launch: "idle", growth: "idle", partnership: "idle" });
    setSystem({ launch: null, growth: null, partnership: null, assets: [], meta: null });
    setActiveTab("launch");
    setSelectedLinkedInAssetId(null);
    setLightboxAssetId(null);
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
      throw new Error(data.errorMessage || data.error || "Asset generation failed.");
    }
    return data;
  }

  async function runQueueForAssets(runId: number, assets: MockupAsset[]) {
    const queue = assets
      .filter((asset) => asset.status === "pending")
      .sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));

    if (queue.length === 0) return;

    setQueueRunning(true);
    let cursor = 0;
    let active = 0;

    await new Promise<void>((resolve) => {
      const pump = () => {
        if (runIdRef.current !== runId) {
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

          setSystem((prev) => ({
            ...prev,
            assets: prev.assets.map((item) =>
              item.id === asset.id ? { ...item, status: "generating", error: undefined } : item,
            ),
          }));

          generateSingleAsset(asset)
            .then((generated) => {
              setSystem((prev) => ({
                ...prev,
                assets: prev.assets.map((item) =>
                  item.id === asset.id
                    ? {
                        ...item,
                        status: generated.status,
                        imageDataUrl: generated.imageDataUrl ?? item.imageDataUrl,
                        error: generated.error ?? undefined,
                        model: generated.model ?? item.model,
                      }
                    : item,
                ),
              }));
            })
            .catch((queueError) => {
              setSystem((prev) => ({
                ...prev,
                assets: prev.assets.map((item) =>
                  item.id === asset.id
                    ? {
                        ...item,
                        status: "error",
                        error:
                          queueError instanceof Error
                            ? queueError.message
                            : "Unknown queue generation error",
                      }
                    : item,
                ),
              }));
            })
            .finally(() => {
              active -= 1;
              pump();
            });
        }
      };

      pump();
    });

    if (runIdRef.current === runId) {
      setQueueRunning(false);
    }
  }

  async function runStage(stage: Stage): Promise<boolean> {
    setError(null);
    setStageState((prev) => ({ ...prev, [stage]: "running" }));

    const currentRunId = runIdRef.current;

    try {
      const response = await fetch("/api/generate/mockup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage,
          productName,
          productUrl,
          audience,
          corePromise,
          visualDirection,
          channels: channels.map((channel) => normalizeChannelTag(channel)),
        }),
      });

      const data = (await response.json()) as StageApiResponse;

      if (!response.ok) {
        throw new Error(data.error || `${stage} stage failed.`);
      }

      if (runIdRef.current !== currentRunId) return false;

      setSystem((prev) => {
        const mergedAssets = mergeAssets(prev.assets, data.assets);
        return {
          launch: data.launch ?? prev.launch,
          growth: data.growth ?? prev.growth,
          partnership: data.partnership ?? prev.partnership,
          assets: mergedAssets,
          meta: data.meta ?? prev.meta,
        };
      });

      const firstLinkedInAsset = data.assets.find((asset) => asset.channel === "linkedin");
      if (firstLinkedInAsset) {
        setSelectedLinkedInAssetId(firstLinkedInAsset.id);
      }

      await runQueueForAssets(currentRunId, data.assets);

      if (runIdRef.current === currentRunId) {
        setStageState((prev) => ({ ...prev, [stage]: "done" }));
      }
      return true;
    } catch (stageError) {
      if (runIdRef.current !== currentRunId) return false;
      setStageState((prev) => ({ ...prev, [stage]: "error" }));
      setError(stageError instanceof Error ? stageError.message : `Unknown ${stage} error`);
      return false;
    }
  }

  async function runFullSequence() {
    resetSystem();
    const currentRunId = runIdRef.current;
    setRunningFullSequence(true);

    const launchOk = await runStage("launch");
    if (runIdRef.current !== currentRunId || !launchOk) {
      setRunningFullSequence(false);
      return;
    }

    const growthOk = await runStage("growth");
    if (runIdRef.current !== currentRunId || !growthOk) {
      setRunningFullSequence(false);
      return;
    }

    await runStage("partnership");
    setRunningFullSequence(false);
  }

  async function handleRegenerateAsset(assetId: string) {
    const asset = system.assets.find((item) => item.id === assetId);
    if (!asset) return;

    setRegeneratingAssetId(asset.id);
    setSystem((prev) => ({
      ...prev,
      assets: prev.assets.map((item) =>
        item.id === asset.id ? { ...item, status: "generating", error: undefined } : item,
      ),
    }));

    try {
      const generated = await generateSingleAsset(asset);
      setSystem((prev) => ({
        ...prev,
        assets: prev.assets.map((item) =>
          item.id === asset.id
            ? {
                ...item,
                status: generated.status,
                imageDataUrl: generated.imageDataUrl ?? item.imageDataUrl,
                error: generated.error ?? undefined,
                model: generated.model ?? item.model,
              }
            : item,
        ),
      }));
    } catch (regenError) {
      setSystem((prev) => ({
        ...prev,
        assets: prev.assets.map((item) =>
          item.id === asset.id
            ? {
                ...item,
                status: "error",
                error:
                  regenError instanceof Error
                    ? regenError.message
                    : "Unknown regeneration error",
              }
            : item,
        ),
      }));
    } finally {
      setRegeneratingAssetId(null);
    }
  }

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: "launch", label: "Launch" },
    { key: "growth", label: "Growth" },
    { key: "partnership", label: "Partnership" },
    { key: "assets", label: "Assets Inspector" },
  ];

  return (
    <div className="space-y-8">
      <section className="surface p-8 sm:p-10">
        <span className="label-chip">Gemini modular pipeline</span>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">
          Launch Twin V5 Stage Runner
        </h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-[var(--ink-1)]">
          Tum sistemleri ister tek tek ister full sequence olarak deneyebilirsin.
          Her stage kendi ciktisini uretir ve onceki stage&apos;e bagimli olmadan calisir.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="surface space-y-4 p-6">
          <h2 className="text-xl font-semibold">Brief</h2>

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

          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={resetSystem}
              disabled={runningFullSequence || queueRunning}
            >
              Reset
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={runFullSequence}
              disabled={runningFullSequence || queueRunning}
            >
              {runningFullSequence ? "Running full sequence..." : "Run Full Sequence"}
            </button>
          </div>
        </div>

        <section className="surface space-y-4 p-6">
          <h2 className="text-xl font-semibold">Stage Controls</h2>

          <div className="grid gap-3">
            {([
              ["launch", "1) Run Launch"],
              ["growth", "2) Run Growth"],
              ["partnership", "3) Run Partnership"],
            ] as Array<[Stage, string]>).map(([stage, label]) => (
              <div key={stage} className="rounded-2xl border border-black/10 bg-white/85 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">{label}</p>
                  <span
                    className={`rounded-full border px-2 py-1 text-xs font-medium ${stageTone(stageState[stage])}`}
                  >
                    {stageState[stage]}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-primary mt-3 w-full"
                  onClick={() => runStage(stage)}
                  disabled={
                    runningFullSequence ||
                    queueRunning ||
                    stageState[stage] === "running"
                  }
                >
                  {stageState[stage] === "running" ? "Running..." : label}
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-black/10 bg-white/80 p-4">
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-1)]">Progress</p>
            <p className="mt-2 text-2xl font-semibold">
              {progress.generated} / {progress.total}
            </p>
            <p className="text-sm text-[var(--ink-1)]">phase: {progress.phase}</p>
            <div className="mt-3 h-2 rounded-full bg-black/10">
              <div
                className="h-2 rounded-full bg-[var(--accent)]"
                style={{
                  width: `${
                    progress.total === 0
                      ? 4
                      : Math.max(4, (progress.generated / progress.total) * 100)
                  }%`,
                }}
              />
            </div>
          </div>

          {system.meta ? (
            <p className="text-xs text-[var(--ink-1)]">text model: {system.meta.textModel}</p>
          ) : null}

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}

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
        </section>
      </section>

      <section className="surface p-6 sm:p-8">
        {activeTab === "launch" ? (
          system.launch ? (
            <div className="space-y-8">
              <h2 className="text-2xl font-semibold">Launch Outputs</h2>

              <article className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-black/10 bg-white/85 p-5">
                  <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-1)]">
                    Positioning
                  </p>
                  <p className="mt-2 text-sm leading-relaxed">{system.launch.positioning}</p>
                </div>
                <div className="rounded-2xl border border-black/10 bg-white/85 p-5">
                  <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-1)]">
                    Product Hunt
                  </p>
                  <p className="mt-2 text-sm">
                    <strong>Tagline:</strong> {system.launch.productHunt.tagline}
                  </p>
                  <p className="mt-2 text-sm">
                    <strong>Maker comment:</strong> {system.launch.productHunt.makerFirstComment}
                  </p>
                  <p className="mt-2 text-sm">
                    <strong>Summary:</strong> {system.launch.productHunt.launchSummary}
                  </p>
                </div>
              </article>

              <article className="rounded-2xl border border-black/10 bg-white/85 p-5">
                <h3 className="text-lg font-semibold">LinkedIn Vertical Carousel (8 slides)</h3>
                <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_220px]">
                  <button
                    type="button"
                    className="w-full text-left"
                    onClick={() =>
                      selectedLinkedInAsset?.imageDataUrl &&
                      setLightboxAssetId(selectedLinkedInAsset.id)
                    }
                  >
                    <div
                      className={`w-full overflow-hidden rounded-2xl border border-black/10 bg-white ${
                        selectedLinkedInAsset
                          ? ratioStyle(selectedLinkedInAsset.aspectRatio)
                          : "aspect-[4/5]"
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
                          {selectedLinkedInAsset?.status || "Slide preview not ready"}
                        </div>
                      )}
                    </div>
                  </button>

                  <div className="grid max-h-[620px] grid-cols-2 gap-2 overflow-auto lg:grid-cols-1">
                    {assetsByChannel.linkedin.map((asset) => (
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
            </div>
          ) : (
            <p className="text-sm text-[var(--ink-1)]">Launch stage henuz calismadi.</p>
          )
        ) : null}

        {activeTab === "growth" ? (
          system.growth ? (
            <div className="space-y-8">
              <h2 className="text-2xl font-semibold">Growth Weekly Loop</h2>
              <article className="rounded-2xl border border-black/10 bg-white/85 p-5">
                <p className="text-sm leading-relaxed">{system.growth.summary}</p>
              </article>

              <article className="grid gap-3 md:grid-cols-3">
                {system.growth.kpis.map((kpi) => (
                  <div key={kpi.id} className="rounded-2xl border border-black/10 bg-white/85 p-4">
                    <p className="text-xs uppercase tracking-wider text-[var(--ink-1)]">{kpi.label}</p>
                    <p className="mt-2 text-2xl font-semibold">{kpi.value}</p>
                    <p className="text-sm font-medium text-emerald-700">{kpi.delta}</p>
                    <p className="mt-2 text-xs text-[var(--ink-1)]">{kpi.insight}</p>
                  </div>
                ))}
              </article>

              <article className="grid gap-4 lg:grid-cols-3">
                {system.growth.modeCards.map((mode) => (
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
              </article>
            </div>
          ) : (
            <p className="text-sm text-[var(--ink-1)]">Growth stage henuz calismadi.</p>
          )
        ) : null}

        {activeTab === "partnership" ? (
          system.partnership ? (
            <div className="space-y-8">
              <h2 className="text-2xl font-semibold">Partnership Opportunity</h2>

              <article className="grid gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-black/10 bg-white/85 p-5 lg:col-span-2">
                  <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-1)]">
                    Suggested Partner Company
                  </p>
                  <p className="mt-2 text-2xl font-semibold">
                    {system.partnership.suggestedPartner.company}
                  </p>
                  <p className="mt-2 text-sm text-[var(--ink-1)]">
                    {system.partnership.suggestedPartner.whyFit}
                  </p>
                </div>
                <div className="rounded-2xl border border-black/10 bg-white/85 p-5">
                  <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-1)]">
                    Partnership Model
                  </p>
                  <p className="mt-2 text-sm leading-relaxed">
                    {system.partnership.suggestedPartner.partnershipModel}
                  </p>
                </div>
              </article>

              <article className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-black/10 bg-white/85 p-5">
                  <h3 className="text-lg font-semibold">Launch Firm Pitch</h3>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--ink-1)]">
                    {system.partnership.launchCompanyPitch.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-black/10 bg-white/85 p-5">
                  <h3 className="text-lg font-semibold">Joint Value Props</h3>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--ink-1)]">
                    {system.partnership.jointValueProps.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </article>

              <article>
                <h3 className="mb-3 text-lg font-semibold">Partnership Visual Pack</h3>
                <div className="grid gap-4 md:grid-cols-3">
                  {assetsByChannel.partnership.map((asset, index) => (
                    <div key={asset.id} className="rounded-2xl border border-black/10 bg-white/85 p-3">
                      <div
                        className={`overflow-hidden rounded-xl border border-black/10 ${ratioStyle(
                          asset.aspectRatio,
                        )}`}
                      >
                        {asset.imageDataUrl ? (
                          <button
                            type="button"
                            className="h-full w-full"
                            onClick={() => setLightboxAssetId(asset.id)}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={asset.imageDataUrl}
                              alt={asset.title}
                              className="h-full w-full object-cover"
                            />
                          </button>
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs text-[var(--ink-1)]">
                            {asset.status}
                          </div>
                        )}
                      </div>
                      <p className="mt-2 text-sm font-semibold">
                        {system.partnership?.visualConcepts[index]?.title || asset.title}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          ) : (
            <p className="text-sm text-[var(--ink-1)]">Partnership stage henuz calismadi.</p>
          )
        ) : null}

        {activeTab === "assets" ? (
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold">Assets Inspector</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {(
                ["product_hunt", "linkedin", "x", "email", "partnership"] as DemoChannel[]
              ).map((channel) => {
                const list = system.assets.filter((asset) => asset.channel === channel);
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
              {system.assets.map((asset) => (
                <article key={asset.id} className="rounded-2xl border border-black/10 bg-white/85 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{asset.title}</p>
                      <p className="text-xs text-[var(--ink-1)]">
                        {mapChannelLabel(asset.channel)} • {asset.aspectRatio} • {asset.id}
                      </p>
                    </div>
                    <span className={`rounded-full border px-2 py-1 text-xs font-medium ${statusTone(asset.status)}`}>
                      {asset.status}
                    </span>
                  </div>

                  <div className={`mt-3 overflow-hidden rounded-xl border border-black/10 bg-white ${ratioStyle(asset.aspectRatio)}`}>
                    {asset.imageDataUrl ? (
                      <button type="button" className="h-full w-full" onClick={() => setLightboxAssetId(asset.id)}>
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
