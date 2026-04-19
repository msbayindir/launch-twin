import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import {
  CRITICAL_ASSET_IDS,
  buildAssetManifest,
  clip,
  computeProgress,
  generateAssetImage,
  generateStrategy,
  normalizeChannels,
  resolveImageModels,
  resolveTextModels,
} from "@/lib/mockup";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY not found. Please check .env.local." },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const payload = (body ?? {}) as Record<string, unknown>;
  const productName = clip(payload.productName, 80);
  const productUrl = clip(payload.productUrl, 200);
  const audience = clip(payload.audience, 180);
  const corePromise = clip(payload.corePromise, 280);
  const visualDirection = clip(payload.visualDirection, 220);
  const channels = normalizeChannels(payload.channels);

  if (!productName || !audience || !corePromise) {
    return NextResponse.json(
      { error: "Product name, audience and core promise are required." },
      { status: 400 },
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const textModels = resolveTextModels();
  const imageModels = resolveImageModels();

  const { strategy, selectedTextModel, error: textError } = await generateStrategy(
    ai,
    textModels,
    {
      productName,
      productUrl,
      audience,
      corePromise,
      visualDirection,
      channels,
    },
  );

  const assets = buildAssetManifest({
    productName,
    audience,
    corePromise,
    visualDirection,
    strategy,
  }).sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));

  for (const asset of assets) {
    if (!CRITICAL_ASSET_IDS.has(asset.id)) continue;

    asset.status = "generating";
    const generated = await generateAssetImage(ai, imageModels, {
      id: asset.id,
      prompt: asset.prompt,
      aspectRatio: asset.aspectRatio,
    });

    asset.status = generated.status;
    if (generated.imageDataUrl) asset.imageDataUrl = generated.imageDataUrl;
    if (generated.model) asset.model = generated.model;
    if (generated.error) asset.error = generated.error;
  }

  const progress = computeProgress(assets, "critical-assets-ready");

  return NextResponse.json({
    launch: strategy.launch,
    growth: strategy.growth,
    assets,
    progress,
    meta: {
      textModel: selectedTextModel,
      textModelFallbacks: textModels,
      imageModelFallbacks: imageModels,
      channels,
      visualTheme: strategy.visualTheme,
      motifKeywords: strategy.motifKeywords,
      textError,
    },
  });
}
