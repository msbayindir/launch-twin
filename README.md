# Launch Twin Mockup

Next.js tabanlı, Gemini odaklı bir ürün mockup'ı:
- Modern landing page
- `studio` ekranında tek tıkla Launch + Growth tam paket üretimi
- Stage runner: Launch -> Growth -> Partnership sirayla ve ayri ayri calistirilabilir
- Partner firma önerisi + B2B is gorusmesi icin partnership pitch paketi
- Sahte auth (`/login`, `/signup`)
- Kurumsal sayfa (`/biz-kimiz`)
- Aşamalı asset üretim kuyruğu + lightbox + LinkedIn dikey carousel viewer
- Partnership sekmesi: ortaklik gerekcesi, meeting flow, objection handling ve 3 gorusme gorseli
- API:
  - `POST /api/generate/mockup` (launch copy + growth report + asset manifest + kritik görseller)
  - `POST /api/generate/mockup/asset` (tekil asset üretimi)

## Kurulum

```bash
npm install
cp .env.example .env.local
```

`.env.local` içine Gemini key gir:

```env
GEMINI_API_KEY=...
GEMINI_TEXT_MODEL=gemini-3.1-pro-preview
NANOBANANA_IMAGE_MODEL=gemini-3-pro-image-preview
```

Uygulama sunum güvenliği için otomatik fallback kullanır:
- Text: `gemini-3.1-pro-preview` → `gemini-2.5-pro` → `gemini-2.5-flash`
- Image: `gemini-3-pro-image-preview` → `gemini-3.1-flash-image-preview` → `gemini-2.5-flash-image`

## Çalıştırma

```bash
npm run dev
```

Tarayıcı:
- [http://localhost:3000](http://localhost:3000) → Ana sayfa
- [http://localhost:3000/studio](http://localhost:3000/studio) → Gemini üretim paneli

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- `@google/genai`

## Not

Auth ekranları bilinçli olarak "demo/fake" tasarlandı; gerçek kullanıcı doğrulaması yapılmıyor.
