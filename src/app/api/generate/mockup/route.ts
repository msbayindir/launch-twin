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

type Stage = "launch" | "growth" | "partnership" | "all";

function normalizeStage(value: unknown): Stage {
  if (value === "launch" || value === "growth" || value === "partnership" || value === "all") {
    return value;
  }
  return "all";
}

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
  const stage = normalizeStage(payload.stage);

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

  const allAssets = buildAssetManifest({
    productName,
    audience,
    corePromise,
    visualDirection,
    strategy,
  }).sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));

  const assets = allAssets.filter((asset) => {
    if (stage === "launch") {
      return (
        asset.channel === "product_hunt" ||
        asset.channel === "linkedin" ||
        asset.channel === "x" ||
        asset.channel === "email"
      );
    }
    if (stage === "partnership") {
      return asset.channel === "partnership";
    }
    if (stage === "growth") {
      return false;
    }
    return true;
  });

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

  const progress =
    assets.length > 0
      ? computeProgress(assets, "critical-assets-ready")
      : { generated: 0, total: 0, phase: "no-assets-in-stage" };

  return NextResponse.json({
    stage,
    launch: stage === "launch" || stage === "all" ? strategy.launch : null,
    growth: stage === "growth" || stage === "all" ? strategy.growth : null,
    partnership: stage === "partnership" || stage === "all" ? strategy.partnership : null,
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
