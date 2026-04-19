import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { clip, generateAssetImage, resolveImageModels } from "@/lib/mockup";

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
  const assetId = clip(payload.assetId, 60);
  const prompt = clip(payload.prompt, 2200);
  const aspectRatio = clip(payload.aspectRatio, 20) || "1:1";
  const channel = clip(payload.channel, 32);

  if (!assetId || !prompt) {
    return NextResponse.json(
      { error: "assetId and prompt are required." },
      { status: 400 },
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const imageModels = resolveImageModels();
  const generated = await generateAssetImage(ai, imageModels, {
    id: assetId,
    prompt,
    aspectRatio,
  });

  return NextResponse.json({
    assetId,
    channel,
    status: generated.status,
    imageDataUrl: generated.imageDataUrl ?? null,
    error: generated.error ?? null,
    model: generated.model ?? null,
  });
}
