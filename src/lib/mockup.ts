import { GoogleGenAI } from "@google/genai";

export type DemoChannel =
  | "product_hunt"
  | "linkedin"
  | "x"
  | "email"
  | "partnership";
export type AssetStatus = "pending" | "generating" | "ready" | "error";

export type LaunchOutput = {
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

export type GrowthKpi = {
  id: string;
  label: string;
  value: string;
  delta: string;
  insight: string;
};

export type GrowthHypothesis = {
  title: string;
  reason: string;
  experiment: string;
  expectedImpact: string;
};

export type GrowthModeCard = {
  mode: "AUTO" | "MANUAL" | "HYBRID";
  title: string;
  description: string;
  recommended: boolean;
};

export type GrowthOutput = {
  summary: string;
  kpis: GrowthKpi[];
  winningSignals: string[];
  weeklyHypotheses: GrowthHypothesis[];
  nextActions: string[];
  modeCards: GrowthModeCard[];
};

export type PartnershipOutput = {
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

export type MockupAsset = {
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

export type MockupProgress = {
  generated: number;
  total: number;
  phase: string;
};

export type StrategyOutput = {
  launch: LaunchOutput;
  growth: GrowthOutput;
  partnership: PartnershipOutput;
  visualTheme: string;
  motifKeywords: string[];
};

export const CRITICAL_ASSET_IDS = new Set(["ph-1", "li-1", "em-1", "ptn-1"]);

export function clip(value: unknown, max = 280): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export function uniqueModels(models: Array<string | undefined>): string[] {
  return Array.from(new Set(models.filter((item): item is string => Boolean(item))));
}

export function resolveTextModels(): string[] {
  return uniqueModels([
    process.env.GEMINI_TEXT_MODEL,
    "gemini-3.1-pro-preview",
    "gemini-2.5-pro",
    "gemini-2.5-flash",
  ]);
}

export function resolveImageModels(): string[] {
  return uniqueModels([
    process.env.NANOBANANA_IMAGE_MODEL,
    "gemini-3-pro-image-preview",
    "gemini-3.1-flash-image-preview",
    "gemini-2.5-flash-image",
  ]);
}

export function normalizeChannels(value: unknown): DemoChannel[] {
  if (!Array.isArray(value)) {
    return ["product_hunt", "linkedin", "x", "email", "partnership"];
  }

  const mapped = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().toLowerCase())
    .map((item): DemoChannel | null => {
      if (item.includes("product")) return "product_hunt";
      if (item.includes("linkedin")) return "linkedin";
      if (item === "x" || item.includes("twitter")) return "x";
      if (item.includes("mail") || item.includes("e-posta") || item.includes("email")) {
        return "email";
      }
      if (item.includes("partner")) return "partnership";
      return null;
    })
    .filter((item): item is DemoChannel => item !== null);

  return mapped.length > 0
    ? Array.from(new Set(mapped))
    : ["product_hunt", "linkedin", "x", "email", "partnership"];
}

function extractJsonPayload(raw: string): string {
  const withoutFences = raw.replace(/```json|```/gi, "").trim();
  const start = withoutFences.indexOf("{");
  const end = withoutFences.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return withoutFences;
  return withoutFences.slice(start, end + 1);
}

function asStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  const list = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
  return list.length > 0 ? list : fallback;
}

function asObjectArray<T>(value: unknown, fallback: T[]): T[] {
  if (!Array.isArray(value)) return fallback;
  const list = value.filter((item): item is T => typeof item === "object" && item !== null);
  return list.length > 0 ? list : fallback;
}

function suggestPartnerCompany(productName: string): {
  company: string;
  whyFit: string;
  partnershipModel: string;
} {
  const name = productName.toLowerCase();
  if (name.includes("linear")) {
    return {
      company: "Figma",
      whyFit:
        "Design-to-delivery handoff acisini birlikte cozen tamamlayici bir isbirligi firsati var.",
      partnershipModel:
        "Co-marketing + deep integration narrative + ortak webinar ve case study paketi.",
    };
  }

  return {
    company: "HubSpot",
    whyFit:
      "Erken asama ekiplerin growth operasyonunu hizlandiran, tamamlayici dagitim ve entegrasyon sinerjisi sunar.",
    partnershipModel:
      "Marketplace integration + ortak icerik serisi + pipeline bazli ortak kampanya.",
  };
}

export function fallbackStrategy(productName: string, corePromise: string): StrategyOutput {
  const suggestedPartner = suggestPartnerCompany(productName);

  return {
    launch: {
      positioning: `${productName} launch ve growth sureclerini tek panelde birlestirir; ekiplerin daha hizli ve tutarli GTM cikmasini saglar.`,
      productHunt: {
        tagline: `${productName}: launch assets and growth loop in one workspace`,
        makerFirstComment:
          "Hey PH! Launch ve growth ciktilarini tek akista ureten demo sistemimizi paylasiyoruz. Fikirlerinizi duymak isteriz.",
        launchSummary: `${corePromise} Bu paket PH, LinkedIn, X ve email icin tek brief'ten uretilir.`,
      },
      linkedin: {
        hook: "50-120 saatlik launch hazirligini 1 panelde hizlandirin.",
        postBody:
          "Launch Twin tek brief'ten Product Hunt galerisi, LinkedIn carousel, X thread gorselleri ve email kitini birlikte uretir.",
        carouselNarrative: [
          "Problem: launch hazirligi kurucunun omzunda",
          "Maliyet: agency/freelance paketleri pahali",
          "Cozum: tek brief, coklu kanal cikti",
          "Nasil: launch + growth tek state",
          "PH: daha net tagline ve maker akisi",
          "LinkedIn: 8 slaytlik dikey hikaye",
          "X + Email: hizli dagitim ve CTA",
          "Next step: Growth modu ile haftalik dongu",
        ],
      },
      x: {
        thread: [
          "Kurucular launch icin 50-120 saat harciyor.",
          "Biz bu sureci tek panelde kisalttik: PH + LinkedIn + X + email.",
          "Tek brief'ten gorsel + metin + CTA uretiliyor.",
          "Lansman bitince Growth modu haftalik hipotez dongusune geciyor.",
        ],
      },
      email: {
        subject: "Launch hazirligini bugun hizlandir",
        preheader: "PH, LinkedIn, X ve email kitini tek brief'ten uret.",
        body: "Launch Twin ile markani koruyarak coklu kanal lansman ciktilarini hizli sekilde olusturabilirsin.",
        cta: "Start Full System",
      },
    },
    growth: {
      summary:
        "Growth modu haftalik hipotez + icerik + olcum dongusu kurar ve bir sonraki haftanin aksiyonlarini otomatik onceliklendirir.",
      kpis: [
        { id: "kpi-1", label: "Signup Conversion", value: "4.8%", delta: "+1.3pp", insight: "LinkedIn carousel 3. slayt en cok etkiyi yaratti." },
        { id: "kpi-2", label: "PH Click-through", value: "11.4%", delta: "+2.1pp", insight: "Net problem-cozum mesaji daha iyi calisti." },
        { id: "kpi-3", label: "Email CTR", value: "6.2%", delta: "+0.9pp", insight: "Konu satiri B varyanti daha iyi performans verdi." },
      ],
      winningSignals: [
        "Teknik dashboard odakli hero gorsel daha yuksek tiklama aldi.",
        "Net benchmark iceren carousel slaytlari daha fazla yorum cekti.",
        "Kisa ve sonuc odakli CTA satirlari daha iyi donustu.",
      ],
      weeklyHypotheses: [
        {
          title: "Persona: PM + EM segmenti",
          reason: "Bu segmentte kayit ve toplanti istegi orani daha yuksek.",
          experiment: "LinkedIn carousel varyanti A/B + email konu satiri test",
          expectedImpact: "Signup conversion +0.8pp",
        },
        {
          title: "Pricing benchmark icerigi",
          reason: "Fiyat karsilastirmasi yorum ve paylasim arttiriyor.",
          experiment: "X thread 2. ve 3. gorselde benchmark varyanti",
          expectedImpact: "Landing CTR +12%",
        },
        {
          title: "Onboarding CTA sadeleştirme",
          reason: "Tek CTA'li akis drop-off'u azaltabilir.",
          experiment: "Email hero altinda tek butonlu varyant",
          expectedImpact: "Activation +6%",
        },
      ],
      nextActions: [
        "AUTO modunda haftalik paketleri planla ve onaya dusur.",
        "LinkedIn'de en iyi saat araliginda yeniden yayinla.",
        "Email'de kazanan subject ile 2. dalga gonderim yap.",
      ],
      modeCards: [
        {
          mode: "AUTO",
          title: "Tam Otomatik",
          description: "Sistem haftalik paketleri performans verisine gore otomatik uretir.",
          recommended: true,
        },
        {
          mode: "MANUAL",
          title: "Manuel Kontrol",
          description: "Her hafta hipotez secimini kullanici yapar, uretimi sistem tamamlar.",
          recommended: false,
        },
        {
          mode: "HYBRID",
          title: "Hibrit",
          description: "Sistem otomatik uretir, kullanici ton/persona kurallarini sabitler.",
          recommended: false,
        },
      ],
    },
    partnership: {
      suggestedPartner,
      launchCompanyPitch: [
        `${productName} launch ve growth ciktilarini tek panelde toplar; ekipler daha az operasyonla daha hizli pazara cikar.`,
        "Kanal bazli tutarli gorsel + metin sistemi sayesinde is ortaklarinin ortak kampanya kalitesi standardize olur.",
        "Haftalik growth dongusu ile ortaklik sonrasi etki olculebilir, sadece kampanya degil sonuc satilir.",
      ],
      jointValueProps: [
        `${suggestedPartner.company} + ${productName} birlikte fikirden canli kampanyaya gecisi hizlandirir.`,
        "Ortak musteriye daha dusuk CAC ve daha hizli activation deneyimi sunulur.",
        "Ortak pazarlama paketleri tekrarlanabilir bir co-sell motoruna donusur.",
      ],
      meetingFlow: [
        "1) Ortak problem tanimi ve hedef segment uyumu",
        "2) Demo: launch paketi + growth dashboard canli akisi",
        "3) Ortak kampanya blueprint'i ve rol dagilimi",
        "4) Basari metrikleri, pilot plan ve timeline onayi",
      ],
      objectionHandling: [
        "Risk: ekiplerin operasyon yuku artar -> Cevap: tek panel ve otomatik paket uretimiyle ek efor azalir.",
        "Risk: marka tutarliligi bozulur -> Cevap: brand lock + kanal template sistemiyle tutarlilik korunur.",
        "Risk: etki olculemez -> Cevap: KPI paneli ve haftalik hipotez dongusuyle sonuclar net raporlanir.",
      ],
      visualConcepts: [
        {
          title: "Joint Value Cover",
          goal: "Iki firmanin birlikte sundugu degeri ilk dakikada netlestirmek",
          sceneBrief:
            "Iki urun arayuzunun baglandigi premium split-screen kompozisyon, strategic partnership hissi",
        },
        {
          title: "Integration Workflow",
          goal: "Teknik ve is akis entegrasyonunu sade sekilde gostermek",
          sceneBrief:
            "Kaynak sistemden launch ve growth katmanina akan veri ve task akisi, modern diagram hissi",
        },
        {
          title: "ROI & Execution Board",
          goal: "Toplanti sonunda ticari etkileri ve pilot plani ikna edici gostermek",
          sceneBrief:
            "KPI panosu, pipeline ilerleyisi ve ortak kampanya kazanclarini vurgulayan executive dashboard sahnesi",
        },
      ],
    },
    visualTheme: "premium minimal SaaS visuals with editorial contrast",
    motifKeywords: ["dashboard", "conversion uplift", "workflow clarity", "team velocity"],
  };
}

export async function generateStrategy(
  ai: GoogleGenAI,
  textModels: string[],
  input: {
    productName: string;
    productUrl: string;
    audience: string;
    corePromise: string;
    visualDirection: string;
    channels: DemoChannel[];
  },
): Promise<{ strategy: StrategyOutput; selectedTextModel: string; error: string | null }> {
  const prompt = `
You are a GTM strategist creating a launch and growth package for an AI startup demo.
Return only strict JSON with this shape:
{
  "launch": {
    "positioning": "string max 260 chars",
    "productHunt": {
      "tagline": "string max 70 chars",
      "makerFirstComment": "string max 260 chars",
      "launchSummary": "string max 260 chars"
    },
    "linkedin": {
      "hook": "string max 140 chars",
      "postBody": "string max 300 chars",
      "carouselNarrative": ["8 short strings"]
    },
    "x": {
      "thread": ["4 short strings"]
    },
    "email": {
      "subject": "string max 70 chars",
      "preheader": "string max 120 chars",
      "body": "string max 260 chars",
      "cta": "string max 50 chars"
    }
  },
  "growth": {
    "summary": "string",
    "kpis": [
      {"id":"kpi-1","label":"string","value":"string","delta":"string","insight":"string"},
      {"id":"kpi-2","label":"string","value":"string","delta":"string","insight":"string"},
      {"id":"kpi-3","label":"string","value":"string","delta":"string","insight":"string"}
    ],
    "winningSignals": ["3 strings"],
    "weeklyHypotheses": [
      {"title":"string","reason":"string","experiment":"string","expectedImpact":"string"},
      {"title":"string","reason":"string","experiment":"string","expectedImpact":"string"},
      {"title":"string","reason":"string","experiment":"string","expectedImpact":"string"}
    ],
    "nextActions": ["3 strings"],
    "modeCards": [
      {"mode":"AUTO","title":"Tam Otomatik","description":"string","recommended":true},
      {"mode":"MANUAL","title":"Manuel Kontrol","description":"string","recommended":false},
      {"mode":"HYBRID","title":"Hibrit","description":"string","recommended":false}
    ]
  },
  "partnership": {
    "suggestedPartner": {
      "company": "string",
      "whyFit": "string",
      "partnershipModel": "string"
    },
    "launchCompanyPitch": ["3 strings"],
    "jointValueProps": ["3 strings"],
    "meetingFlow": ["4 strings"],
    "objectionHandling": ["3 strings"],
    "visualConcepts": [
      {"title":"string","goal":"string","sceneBrief":"string"},
      {"title":"string","goal":"string","sceneBrief":"string"},
      {"title":"string","goal":"string","sceneBrief":"string"}
    ]
  },
  "visualTheme": "string",
  "motifKeywords": ["4 short strings"]
}

Context:
- Product name: ${input.productName}
- Product url: ${input.productUrl || "not provided"}
- Audience: ${input.audience}
- Core promise: ${input.corePromise}
- Visual direction: ${input.visualDirection}
- Channels: ${input.channels.join(", ")}
- Language: Turkish
`;

  const defaultStrategy = fallbackStrategy(input.productName, input.corePromise);
  let selectedTextModel = textModels[0] ?? "gemini-3.1-pro-preview";
  let lastError: string | null = null;

  for (const model of textModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: "application/json" },
      });

      const parsed = JSON.parse(extractJsonPayload(response.text ?? "{}")) as Partial<StrategyOutput>;

      const strategy: StrategyOutput = {
        launch: {
          positioning: clip(parsed.launch?.positioning, 260) || defaultStrategy.launch.positioning,
          productHunt: {
            tagline:
              clip(parsed.launch?.productHunt?.tagline, 70) || defaultStrategy.launch.productHunt.tagline,
            makerFirstComment:
              clip(parsed.launch?.productHunt?.makerFirstComment, 260) ||
              defaultStrategy.launch.productHunt.makerFirstComment,
            launchSummary:
              clip(parsed.launch?.productHunt?.launchSummary, 260) ||
              defaultStrategy.launch.productHunt.launchSummary,
          },
          linkedin: {
            hook: clip(parsed.launch?.linkedin?.hook, 140) || defaultStrategy.launch.linkedin.hook,
            postBody: clip(parsed.launch?.linkedin?.postBody, 300) || defaultStrategy.launch.linkedin.postBody,
            carouselNarrative: asStringArray(
              parsed.launch?.linkedin?.carouselNarrative,
              defaultStrategy.launch.linkedin.carouselNarrative,
            ).slice(0, 8),
          },
          x: {
            thread: asStringArray(parsed.launch?.x?.thread, defaultStrategy.launch.x.thread).slice(0, 4),
          },
          email: {
            subject: clip(parsed.launch?.email?.subject, 70) || defaultStrategy.launch.email.subject,
            preheader: clip(parsed.launch?.email?.preheader, 120) || defaultStrategy.launch.email.preheader,
            body: clip(parsed.launch?.email?.body, 260) || defaultStrategy.launch.email.body,
            cta: clip(parsed.launch?.email?.cta, 50) || defaultStrategy.launch.email.cta,
          },
        },
        growth: {
          summary: clip(parsed.growth?.summary, 420) || defaultStrategy.growth.summary,
          kpis: Array.isArray(parsed.growth?.kpis) && parsed.growth?.kpis.length >= 3
            ? parsed.growth.kpis.slice(0, 3).map((item, index) => ({
                id: clip(item.id, 24) || `kpi-${index + 1}`,
                label: clip(item.label, 40) || defaultStrategy.growth.kpis[index]?.label || "KPI",
                value: clip(item.value, 20) || defaultStrategy.growth.kpis[index]?.value || "0%",
                delta: clip(item.delta, 20) || defaultStrategy.growth.kpis[index]?.delta || "+0%",
                insight: clip(item.insight, 140) || defaultStrategy.growth.kpis[index]?.insight || "",
              }))
            : defaultStrategy.growth.kpis,
          winningSignals: asStringArray(parsed.growth?.winningSignals, defaultStrategy.growth.winningSignals).slice(0, 3),
          weeklyHypotheses:
            Array.isArray(parsed.growth?.weeklyHypotheses) && parsed.growth?.weeklyHypotheses.length >= 3
              ? parsed.growth.weeklyHypotheses.slice(0, 3).map((item, index) => ({
                  title: clip(item.title, 80) || defaultStrategy.growth.weeklyHypotheses[index]?.title || "Hypothesis",
                  reason: clip(item.reason, 160) || defaultStrategy.growth.weeklyHypotheses[index]?.reason || "",
                  experiment:
                    clip(item.experiment, 160) || defaultStrategy.growth.weeklyHypotheses[index]?.experiment || "",
                  expectedImpact:
                    clip(item.expectedImpact, 60) ||
                    defaultStrategy.growth.weeklyHypotheses[index]?.expectedImpact ||
                    "",
                }))
              : defaultStrategy.growth.weeklyHypotheses,
          nextActions: asStringArray(parsed.growth?.nextActions, defaultStrategy.growth.nextActions).slice(0, 3),
          modeCards:
            Array.isArray(parsed.growth?.modeCards) && parsed.growth?.modeCards.length >= 3
              ? parsed.growth.modeCards.slice(0, 3).map((item, index) => ({
                  mode:
                    item.mode === "AUTO" || item.mode === "MANUAL" || item.mode === "HYBRID"
                      ? item.mode
                      : defaultStrategy.growth.modeCards[index]?.mode || "AUTO",
                  title: clip(item.title, 40) || defaultStrategy.growth.modeCards[index]?.title || "Mode",
                  description:
                    clip(item.description, 180) || defaultStrategy.growth.modeCards[index]?.description || "",
                  recommended: Boolean(item.recommended),
                }))
              : defaultStrategy.growth.modeCards,
        },
        partnership: {
          suggestedPartner: {
            company:
              clip(parsed.partnership?.suggestedPartner?.company, 60) ||
              defaultStrategy.partnership.suggestedPartner.company,
            whyFit:
              clip(parsed.partnership?.suggestedPartner?.whyFit, 200) ||
              defaultStrategy.partnership.suggestedPartner.whyFit,
            partnershipModel:
              clip(parsed.partnership?.suggestedPartner?.partnershipModel, 180) ||
              defaultStrategy.partnership.suggestedPartner.partnershipModel,
          },
          launchCompanyPitch: asStringArray(
            parsed.partnership?.launchCompanyPitch,
            defaultStrategy.partnership.launchCompanyPitch,
          ).slice(0, 3),
          jointValueProps: asStringArray(
            parsed.partnership?.jointValueProps,
            defaultStrategy.partnership.jointValueProps,
          ).slice(0, 3),
          meetingFlow: asStringArray(
            parsed.partnership?.meetingFlow,
            defaultStrategy.partnership.meetingFlow,
          ).slice(0, 4),
          objectionHandling: asStringArray(
            parsed.partnership?.objectionHandling,
            defaultStrategy.partnership.objectionHandling,
          ).slice(0, 3),
          visualConcepts: asObjectArray(
            parsed.partnership?.visualConcepts,
            defaultStrategy.partnership.visualConcepts,
          )
            .slice(0, 3)
            .map((item, index) => ({
              title:
                clip((item as { title?: string }).title, 60) ||
                defaultStrategy.partnership.visualConcepts[index]?.title ||
                `Partnership Visual ${index + 1}`,
              goal:
                clip((item as { goal?: string }).goal, 160) ||
                defaultStrategy.partnership.visualConcepts[index]?.goal ||
                "",
              sceneBrief:
                clip((item as { sceneBrief?: string }).sceneBrief, 200) ||
                defaultStrategy.partnership.visualConcepts[index]?.sceneBrief ||
                "",
            })),
        },
        visualTheme: clip(parsed.visualTheme, 120) || defaultStrategy.visualTheme,
        motifKeywords: asStringArray(parsed.motifKeywords, defaultStrategy.motifKeywords).slice(0, 4),
      };

      if (strategy.launch.linkedin.carouselNarrative.length < 8) {
        strategy.launch.linkedin.carouselNarrative = [
          ...strategy.launch.linkedin.carouselNarrative,
          ...defaultStrategy.launch.linkedin.carouselNarrative,
        ].slice(0, 8);
      }

      if (strategy.launch.x.thread.length < 4) {
        strategy.launch.x.thread = [...strategy.launch.x.thread, ...defaultStrategy.launch.x.thread].slice(0, 4);
      }

      if (strategy.partnership.visualConcepts.length < 3) {
        strategy.partnership.visualConcepts = [
          ...strategy.partnership.visualConcepts,
          ...defaultStrategy.partnership.visualConcepts,
        ].slice(0, 3);
      }

      selectedTextModel = model;
      return { strategy, selectedTextModel, error: null };
    } catch (error) {
      lastError = error instanceof Error ? error.message : "Text generation failed.";
    }
  }

  return { strategy: defaultStrategy, selectedTextModel, error: lastError };
}

export function buildAssetManifest(input: {
  productName: string;
  audience: string;
  corePromise: string;
  visualDirection: string;
  strategy: StrategyOutput;
}): MockupAsset[] {
  const base = `Product: ${input.productName}. Audience: ${input.audience}. Core promise: ${input.corePromise}. Visual direction: ${input.visualDirection}. Theme: ${input.strategy.visualTheme}. Motifs: ${input.strategy.motifKeywords.join(", ")}.`;

  const phAssets: MockupAsset[] = [1, 2, 3, 4, 5, 6].map((index) => ({
    id: `ph-${index}`,
    title: `PH Gallery ${index}`,
    channel: "product_hunt",
    type: index === 1 ? "hero" : "gallery",
    aspectRatio: "16:9",
    prompt: `${base} Product Hunt gallery slide ${index}. Messaging hint: ${
      index === 1 ? input.strategy.launch.productHunt.tagline : input.strategy.launch.productHunt.launchSummary
    }. High quality, no text, UI-focused composition.`,
    priority: index === 1 ? 1 : 3,
    status: "pending",
  }));

  const linkedinAssets: MockupAsset[] = input.strategy.launch.linkedin.carouselNarrative.map((line, index) => ({
    id: `li-${index + 1}`,
    title: `LinkedIn Carousel ${index + 1}`,
    channel: "linkedin",
    type: "carousel",
    aspectRatio: "4:5",
    prompt: `${base} LinkedIn vertical carousel slide ${index + 1}. Narrative: ${line}. Editorial SaaS style, no text overlay, centered focal point.`,
    priority: index === 0 ? 1 : 4,
    status: "pending",
  }));

  const xAssets: MockupAsset[] = input.strategy.launch.x.thread.map((line, index) => ({
    id: `x-${index + 1}`,
    title: `X Thread Visual ${index + 1}`,
    channel: "x",
    type: "thread",
    aspectRatio: "16:9",
    prompt: `${base} X thread visual ${index + 1}. Message: ${line}. Modern product storytelling style, no text.`,
    priority: 5,
    status: "pending",
  }));

  const emailAsset: MockupAsset = {
    id: "em-1",
    title: "Email Hero",
    channel: "email",
    type: "email_hero",
    aspectRatio: "16:9",
    prompt: `${base} Email hero visual for onboarding campaign. Tone: premium, clean, conversion-focused, no text.`,
    priority: 1,
    status: "pending",
  };

  const partnershipAssets: MockupAsset[] = input.strategy.partnership.visualConcepts.map(
    (concept, index) => ({
      id: `ptn-${index + 1}`,
      title: `Partnership Visual ${index + 1}: ${concept.title}`,
      channel: "partnership",
      type: "partnership_meeting",
      aspectRatio: "16:9",
      prompt: `${base} Partnership meeting visual ${index + 1}. Title: ${concept.title}. Goal: ${concept.goal}. Scene brief: ${concept.sceneBrief}. Executive presentation quality, no text overlay.`,
      priority: index === 0 ? 1 : 4,
      status: "pending",
    }),
  );

  return [...phAssets, ...linkedinAssets, ...xAssets, emailAsset, ...partnershipAssets];
}

export function computeProgress(assets: MockupAsset[], phase: string): MockupProgress {
  const generated = assets.filter((asset) => asset.status === "ready").length;
  return {
    generated,
    total: assets.length,
    phase,
  };
}

export async function generateAssetImage(
  ai: GoogleGenAI,
  imageModels: string[],
  asset: Pick<MockupAsset, "id" | "prompt" | "aspectRatio">,
): Promise<{ status: AssetStatus; imageDataUrl?: string; error?: string; model?: string }> {
  let lastError: string | undefined;

  for (const model of imageModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: `${asset.prompt}\nAspect ratio target: ${asset.aspectRatio}.`,
      });

      const imagePart = response.candidates?.[0]?.content?.parts?.find((part) => Boolean(part.inlineData?.data));
      const imageData = imagePart?.inlineData?.data ?? response.data;
      const mimeType = imagePart?.inlineData?.mimeType ?? "image/png";

      if (imageData) {
        return {
          status: "ready",
          imageDataUrl: `data:${mimeType};base64,${imageData}`,
          model,
        };
      }

      lastError = `${model} did not return inline image data.`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : "Unknown image generation error.";
    }
  }

  return {
    status: "error",
    error: lastError || "Image generation failed for all models.",
  };
}
