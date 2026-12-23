# cankoroot — Portfolio & Engineering Journal (`CARBON // 01`)

Burak "cankoroot" Yaldız kişisel portfolyo, mühendislik laboratuvarı, teknik blog ve gelişim günlüğü.

## Yığın (Stack)

- **Framework:** Next.js 16.5 (App Router) + React 19 + TypeScript (strict)
- **Stil:** Tailwind CSS v4 + `@tailwindcss/typography` (`CARBON // 01` endüstriyel tasarım sistemi)
- **Veritabanı / ORM:** PostgreSQL (Supabase) + Prisma 7.10 (`@prisma/adapter-pg`)
- **3D & Etkileşim:** Three.js + React Three Fiber + Drei (`PerformanceMonitor`) + `@xyflow/react` + Framer Motion + Lenis
- **İçerik & Güvenlik:** Unified (`remark` / `rehype-sanitize`) + Shiki JS Engine + Zod v4 + Radix Dialog

## Kurulum & Geliştirme

```bash
npm install
cp .env.example .env.local
npx prisma generate
npm run dev
```

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Windows Defender `EPERM` korumalı geliştirme sunucusu (`scripts/dev.mjs` → `--webpack`) |
| `npm run dev:turbo` | İsteğe bağlı Turbopack geliştirme modu |
| `npm run typecheck` | TypeScript tip denetimi (`tsc --noEmit`) |
| `npm run lint` | ESLint 9 denetimi |
| `npm run build` | `prisma generate && next build` üretim derlemesi |

`DATABASE_URL` tanımlı olmadığında geliştirme ortamında uygulama otomatik olarak çift dilli (`tr`/`en`) bellek içi mock/demo repository üzerinde çalışır. Üretim ortamında yönetim ve veri rotaları fail-closed davranır.

> **Windows Defender Notu:** `scripts/win-rename-guard.cjs`, yalnızca geliştirme modunda `.next` klasörü içindeki `fs.rename` / `fs.promises.rename` çağrılarına `EPERM`/`EACCES`/`EBUSY` backoff uygular; `node_modules` dosyalarına dokunulmaz ve üretim derlemesine etkisi yoktur.

## Klasör Mimarisi

```text
src/
├── app/
│   ├── (public)/[locale]/   # tr/en: Ana sayfa, /projeler, /blog, /gunluk, /cv, /iletisim, /gizlilik
│   ├── admin/               # Fail-closed yönetim paneli (/admin/chat, /admin/analytics, /admin/login)
│   ├── api/                 # /api/chat/* ve /api/analytics/* uç noktaları
│   ├── rss.xml/route.ts     # Çift dilli RSS 2.0 akışı (FSEK uyumlu)
│   ├── manifest.ts          # Temel PWA manifest
│   ├── robots.ts            # /admin ve /api crawler engeli
│   └── sitemap.ts           # Dinamik public site haritası
├── components/
│   ├── 3d/                  # Kalıcı MonolithStage, ShaderImage (hover GLSL)
│   ├── animations/          # Lenis, KineticHeading, AtmosphereController, CustomCursor
│   ├── lab/                 # ArchitectureDiagram (@xyflow/react), InteractivePlayground, TerminalOverlay
│   ├── chat/                # Gemini tarzı geniş canlı sohbet + dosya eki + Presence
│   ├── blog/                # Blog arşiv, MarkdownArticleClient, ShareBar
│   ├── projects/            # ProjectIndexPortal, ProjectArchiveClient, ProjectCoverLightbox
│   ├── layout/              # Navbar, CommandPalette, BookmarksDrawer, StatusBar, Footer
│   └── ui/                  # CanvasErrorBoundary, ImageLightbox, EmptyState, NowWidget, BookmarkButton
├── data/                    # now.json, cv.ts
├── dictionaries/            # tr.json, en.json
└── lib/                     # architecture-graphs, validations (Zod), i18n, analytics, chat, repositories
```

## Öne Çıkan Özellikler

- Kalıcı `frameloop="always"` / alt sayfalarda `never` 42-dilimli kinetik karbon monolit (`PerformanceMonitor` adaptif DPR)
- `@xyflow/react` etkileşimli mimari topolojiler + 4 preset canlı mühendislik simülatörü (`motion`, `queue`, `sync`, `shader`)
- `Ctrl+\`` / `T` etkileşimli terminal, `Ctrl+K` komut paleti, `?` klavye kısayolları rehberi
- Yazdırılabilir A4 uyumlu `/cv` sayfası (`@media print`)
- Dinamik `next/og` görselleri, `/rss.xml`, `/manifest.webmanifest`
- Supabase Realtime (veya yerel 2-sekmeli Demo `BroadcastChannel`) destekli canlı insan sohbeti
- Çerezsiz, ham IP/UA saklamayan Privacy-First site & içerik analitiği

## Klavye Kısayolları

| Kısayol | Eylem |
| --- | --- |
| `Ctrl+K` / `Cmd+K` | Komut paletini aç |
| `T` / `` Ctrl+` `` | Etkileşimli terminali aç / kapat |
| `B` | Yerel okuma listesini (yer imlerini) aç |
| `?` | Kısayol rehberini aç / kapat |
| `1` – `5` | Ana Sayfa, Projeler, Yazılar, Günlük, İletişim |
| `C` | Canlı sohbete git (`/iletisim#live-chat`) |
| `Esc` | Açık pencere / çekmece / lightbox kapat |

## Gizlilik & KVKK Özeti

- **Zorunlu oturum çerezi:** Canlı sohbet geçmişi için `cankoroot_chat_session` (`HttpOnly`, `SameSite=Lax`, üretimde `Secure`, 1 yıl) ve yalnızca `/admin` girişi için Supabase Auth çerezi kullanılır. Reklam/izleme çerezi yoktur.
- **İsteğe bağlı cihaz içi yer imleri:** Kullanıcı *"Kaydet"* butonuna bastığında yalnızca başlık ve dahili rota `cankoroot_bookmarks_v1` anahtarıyla tarayıcı `localStorage` belleğinde tutulur; sunucuya gönderilmez ve tek tıkla silinebilir.
- **Çerezsiz toplu analitik:** Ham IP ve tam `User-Agent` veritabanına yazılmaz; tekil sayım 48 saat içinde silinen günlük dönen tuzlu `HMAC-SHA256` özetiyle yapılır. Analitik amaçlı çerez/`localStorage`/fingerprinting yoktur.
- **Yerel fontlar:** `Space Grotesk`, `Inter` ve `JetBrains Mono` derleme zamanında yerel olarak paketlenir; harici Google Fonts CDN isteği gönderilmez.

## Faz 2 (Supabase / Üretim) Hazırlık Kontrol Listesi

1. `.env.local` içine `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAIL`, `CONTACT_RATE_LIMIT_SALT` ve `ANALYTICS_DAILY_SALT` değerlerini tanımlayın.
2. `npx prisma db push` (veya migration) sonrasında Supabase SQL Editor'de `prisma/rls-policies.sql` dosyasını çalıştırın.
3. Private `chat-attachments` Storage bucket politikalarını ve 365 günlük imha / 48 saatlik analitik budama görevini doğrulayın.
4. Yurt dışı barındırma sürekli/düzenli kullanımında 2024 KVKK m.9 uyarınca Standart Sözleşme (SCC) bildirimi veya yurt içi barındırma gereksinimlerini tamamlayın.
