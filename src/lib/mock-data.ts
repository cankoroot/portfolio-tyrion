import type {
  ChangelogType,
  PostType,
  ProjectCategory,
  ProjectMetric,
  ProjectStickerColor,
} from '@/types/content';

export interface MockPostRecord {
  id: string;
  slug: string;
  titleTr: string;
  titleEn: string;
  excerptTr: string;
  excerptEn: string;
  contentTr: string;
  contentEn: string;
  type: PostType;
  tags: string[];
  readingTimeMin: number;
  sourceName: string | null;
  sourceUrl: string | null;
  featured: boolean;
  published: boolean;
  publishedAt: string;
}

export interface MockProjectRecord {
  id: string;
  slug: string;
  titleTr: string;
  titleEn: string;
  taglineTr: string;
  taglineEn: string;
  summaryTr: string;
  summaryEn: string;
  architectureTr: string | null;
  architectureEn: string | null;
  highlightsTr: string[];
  highlightsEn: string[];
  category: ProjectCategory;
  techStack: string[];
  coverImage: string | null;
  liveUrl: string | null;
  githubUrl: string | null;
  year: number;
  status: string;
  metrics: ProjectMetric[];
  whyIBuiltItTr?: string | null;
  whyIBuiltItEn?: string | null;
  stickerEnabled?: boolean;
  stickerText?: string | null;
  stickerColor?: ProjectStickerColor;
  featured: boolean;
  published: boolean;
  sortOrder: number;
}

export interface MockChangelogRecord {
  id: string;
  version: string;
  titleTr: string;
  titleEn: string;
  summaryTr: string;
  summaryEn: string;
  detailsTr: string | null;
  detailsEn: string | null;
  type: ChangelogType;
  tags: string[];
  published: boolean;
  releasedAt: string;
}

export const MOCK_PROJECTS: MockProjectRecord[] = [
  {
    id: '0194b100-0007-7000-8000-000000000007',
    slug: 'mistik-sunak',
    titleTr: 'Mistik Sunak',
    titleEn: 'Mistik Sunak',
    taglineTr:
      'Multimodal Gemini AI, görsel ön-doğrulama ve PostgreSQL RLS ile 5 modüllü kehanet & astroloji PWA platformu.',
    taglineEn:
      'Five-module AI symbolic reading & astrology PWA backed by multimodal Gemini verification and PostgreSQL RLS.',
    summaryTr:
      'Tarot, Kahve Falı, El Falı, Rüya Yorumu ve Astroloji & Doğum Haritası olmak üzere 5 modül ile 7 Carl Jung arketip esinli AI personayı tek PWA deneyiminde birleştiren web uygulaması. Kahve ve El Falı yüklemelerinde alakasız görsellerde kota düşmeyen anti-troll ön-doğrulama, rüya metinlerinde AI aktarımı öncesi redactPII maskeleme ve aboneliksiz 30 günlük Shopier webhook üyelik katmanları (Gezgin / Mistik / Kahin) sunar. Tüm yorumlar 18+ sembolik anlatı ve eğlence amaçlıdır; tıbbi, hukuki veya finansal tavsiye niteliği taşımaz.',
    summaryEn:
      'A five-module PWA uniting Tarot, Coffee Reading, Palm Reading, Dream Interpretation, and Astrology & Birth Charts with 7 Carl Jung archetype-inspired AI personas. Includes anti-troll multimodal image pre-verification that refunds quota on unrelated uploads, a redactPII privacy filter prior to LLM dispatch for dream entries, and non-recurring 30-day Shopier webhook tiers (Gezgin / Mistik / Kahin). All readings are strictly 18+ symbolic storytelling and entertainment — never medical, legal, or financial advice.',
    architectureTr: `## Multimodal Doğrulama ve Gizlilik Hattı

İstemciden gelen her istek önce JWT + \`HttpOnly\` refresh token ve abonelik/kota katmanından geçer. Kahve ve El Falı görselleri ana yorum üretimine gönderilmeden önce hafif bir Gemini multimodal ön-doğrulama kapısından geçerek alakasız/troll içeriklerde kullanıcının kotasını iade eder.

\`\`\`ts
if (!visionCheck.isValidSubject) {
  await refundQuota(userId, module);
  return { status: 'BLOCKED', refunded: true };
}

const safePrompt = redactPII(input.dreamText);
const reading = await gemini.generate({ persona, prompt: safePrompt });
\`\`\`

### Kimlik, RLS ve Ödeme Eşleme

- **Auth & Saklama:** \`PBKDF2/scrypt\` parola özeti, \`HttpOnly\` refresh token ve Supabase PostgreSQL Row Level Security (RLS) ile kullanıcı bazlı sıkı izolasyon.
- **Ödeme:** Aboneliksiz 30 günlük **Shopier** webhook akışı; ham e-posta tutmak yerine \`HMAC-SHA256\` e-posta hash eşlemesi kullanılır.
- **Dağıtım:** Çevrimdışı önbellekli PWA kabuğu ve Web Push bildirimleri.`,
    architectureEn: `## Multimodal Verification & Privacy Pipeline

Every client request passes through JWT + \`HttpOnly\` refresh token verification and tier-based quota checks first. Coffee and Palm uploads run through a lightweight Gemini multimodal pre-screen so unrelated/troll images are rejected without consuming user quota.

\`\`\`ts
if (!visionCheck.isValidSubject) {
  await refundQuota(userId, module);
  return { status: 'BLOCKED', refunded: true };
}

const safePrompt = redactPII(input.dreamText);
const reading = await gemini.generate({ persona, prompt: safePrompt });
\`\`\`

### Auth, RLS & Payment Mapping

- **Auth & Storage:** \`PBKDF2/scrypt\` password hashing, \`HttpOnly\` refresh tokens, and strict Supabase PostgreSQL Row Level Security (RLS) tenant isolation.
- **Billing:** Non-recurring 30-day **Shopier** webhook fulfillment matched via \`HMAC-SHA256\` email hashing instead of raw email lookups.
- **Delivery:** Installable PWA shell with Web Push notifications.`,
    highlightsTr: [
      'Kahve ve El Falı yüklemelerinde AI tabanlı anti-troll görsel ön-doğrulama; alakasız görsellerde kota düşülmez',
      'Rüya metinlerinde AI aktarımı öncesi redactPII maskeleme, PostgreSQL RLS izolasyonu ve HttpOnly / scrypt kimlik doğrulama',
      'Aboneliksiz 3 katmanlı üyelik (Gezgin / Mistik / Kahin), HMAC-SHA256 e-posta eşlemeli Shopier webhook ve PWA / Web Push',
    ],
    highlightsEn: [
      'AI-powered anti-troll image pre-verification on Coffee and Palm uploads so unrelated images never consume quota',
      'Pre-LLM redactPII masking on dream texts paired with PostgreSQL RLS isolation and HttpOnly / scrypt authentication',
      'Non-recurring 3-tier membership (Gezgin / Mistik / Kahin), HMAC-SHA256 email-matched Shopier webhooks, and PWA / Web Push',
    ],
    category: 'FULLSTACK',
    techStack: [
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Framer Motion',
      'Google Gemini AI',
      'Supabase',
      'PostgreSQL RLS',
      'PWA',
      'Shopier',
    ],
    coverImage: '/projects/mistik-sunak.jpg',
    liveUrl: 'https://www.mistiksunak.com.tr',
    githubUrl: null,
    year: 2026,
    status: 'Production',
    metrics: [
      { labelTr: 'Kehanet Modülü', labelEn: 'Reading Modules', value: '5' },
      { labelTr: 'AI Persona', labelEn: 'AI Personas', value: '7' },
      { labelTr: 'Arcana Kartı', labelEn: 'Arcana Cards', value: '78' },
    ],
    whyIBuiltItTr:
      'İnsanların gerçekten merak edip oynadığı, ama arkada sıkı gizlilik ve kota disiplini olan bir AI ürünü baştan sona denemek istedim.',
    whyIBuiltItEn:
      'I wanted to ship an AI product people genuinely have fun exploring while still enforcing strict privacy and quota discipline underneath.',
    stickerEnabled: true,
    stickerText: 'v2.4',
    stickerColor: 'signal',
    featured: true,
    published: true,
    sortOrder: 0,
  },
  {
    id: '0194b100-0001-7000-8000-000000000001',
    slug: 'kuzeypulse',
    titleTr: 'KuzeyPulse',
    titleEn: 'KuzeyPulse',
    taglineTr: 'Gerçek zamanlı SLO bütçesi ve RLS izolasyonlu telemetri konsolu.',
    taglineEn: 'Real-time SLO budgets and RLS-isolated telemetry console.',
    summaryTr:
      'Orta ölçekli ürün ekiplerinin mikroservis gecikme bütçelerini, hata oranlarını ve dağıtım korelasyonlarını tek ekranda izlemesi için geliştirilen web platformu. Her kiracı verisi PostgreSQL Row Level Security ile izole edilir.',
    summaryEn:
      'A web platform enabling mid-size product teams to track service latency budgets, error rates, and release correlations in one place. Tenant data is strictly isolated using PostgreSQL Row Level Security.',
    architectureTr: `## Veri Akışı ve Katmanlar

Gelen OpenTelemetry metrikleri önce hafif bir HTTP alıcı katmanında doğrulanır ve dakikalık özet pencerelerine indirgenir. Arayüz tarafında Next.js Sunucu Bileşenleri, ağır sorgu sonuçlarını doğrudan PostgreSQL görünümlerinden okur.

\`\`\`sql
CREATE INDEX CONCURRENTLY idx_slo_samples_tenant_ts
  ON slo_samples (tenant_id, service_id, bucket_at DESC)
  INCLUDE (p95_ms, error_rate);
\`\`\`

### Neden Bu Şema?

Ham olayları doğrudan grafik sorgularına bağlamak yerine, 1 dakikalık önceden toplanmış satırlar kullanmak p95 panel açılış süresini 1.4 saniyeden 180 milisaniyeye düşürdü.`,
    architectureEn: `## Data Flow & Layers

Incoming OpenTelemetry spans are validated at a lightweight ingestion edge and rolled into one-minute windows. On the UI side, Next.js Server Components read pre-aggregated PostgreSQL views directly.

\`\`\`sql
CREATE INDEX CONCURRENTLY idx_slo_samples_tenant_ts
  ON slo_samples (tenant_id, service_id, bucket_at DESC)
  INCLUDE (p95_ms, error_rate);
\`\`\`

### Why This Schema?

Reading pre-rolled one-minute buckets instead of raw event streams lowered p95 dashboard load times from 1.4s to 180ms without adding a separate OLAP cluster.`,
    highlightsTr: [
      'PostgreSQL RLS ve bileşik kaplayıcı indekslerle kiracı izolasyonu',
      'Redis destekli kayan pencere uyarı bastırma (alert deduplication)',
      'Klavye kısayolları ile filtreleme ve paylaşılabilir zaman aralığı URL yapısı',
    ],
    highlightsEn: [
      'Strict tenant isolation via PostgreSQL RLS and covering composite indexes',
      'Redis-backed sliding-window alert deduplication',
      'Keyboard-first filtering with shareable URL-encoded time windows',
    ],
    category: 'FULLSTACK',
    techStack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Redis', 'OpenTelemetry'],
    coverImage: '/projects/kuzeypulse.png',
    liveUrl: 'https://kuzeypulse.cankoroot.dev',
    githubUrl: 'https://github.com/cankoroot/kuzeypulse',
    year: 2026,
    status: 'Production',
    metrics: [
      { labelTr: 'p95 Panel Süresi', labelEn: 'p95 Dashboard Load', value: '180 ms' },
      { labelTr: 'Günlük Olay', labelEn: 'Daily Events', value: '4.2M' },
      { labelTr: 'Sorgu Azalması', labelEn: 'Query Reduction', value: '-61%' },
    ],
    whyIBuiltItTr:
      'Her küçük proje için ayrı bir DevOps yığını kurmak yerine tek PostgreSQL veritabanıyla ne kadar temiz telemetri okunabildiğini görmek istedim.',
    whyIBuiltItEn:
      'I wanted to test how clean telemetry dashboards can be on plain PostgreSQL before spinning up a separate analytics cluster.',
    stickerEnabled: true,
    stickerText: 'Coffee-fueled',
    stickerColor: 'amber',
    featured: true,
    published: true,
    sortOrder: 1,
  },
  {
    id: '0194b100-0002-7000-8000-000000000002',
    slug: 'sentinelmq',
    titleTr: 'SentinelMQ',
    titleEn: 'SentinelMQ',
    taglineTr: 'Broker gerektirmeyen, PostgreSQL üzerinde ACID garantili webhook motoru.',
    taglineEn: 'Brokerless, ACID-guaranteed webhook relay built directly on PostgreSQL.',
    summaryTr:
      'Harici mesaj kuyruğu işletme yükü olmadan güvenilir webhook gönderimi sağlamak amacıyla geliştirilen dağıtım katmanı. HMAC-SHA256 imza doğrulaması, üstel geri çekilme ve dead-letter inceleme araçları içerir.',
    summaryEn:
      'A delivery engine designed to ship reliable webhooks without operating a separate message broker. Includes HMAC-SHA256 payload signing, exponential backoff retries, and dead-letter inspection.',
    architectureTr: `## Kilitlenmeyen İşçi Tüketimi

Birden fazla Node.js işçisi aynı \`webhook_deliveries\` tablosundan paralel olarak satır çekmek için PostgreSQL \`FOR UPDATE SKIP LOCKED\` mekanizmasını kullanır.

\`\`\`sql
WITH claimed AS (
  SELECT id FROM webhook_deliveries
  WHERE status = 'PENDING' AND next_attempt_at <= NOW()
  ORDER BY next_attempt_at ASC
  LIMIT 25
  FOR UPDATE SKIP LOCKED
)
UPDATE webhook_deliveries d
SET status = 'PROCESSING', locked_at = NOW()
FROM claimed c
WHERE d.id = c.id
RETURNING d.*;
\`\`\``,
    architectureEn: `## Lock-Free Worker Claiming

Multiple Node.js workers safely pull concurrent batches from the same \`webhook_deliveries\` table using PostgreSQL \`FOR UPDATE SKIP LOCKED\`.

\`\`\`sql
WITH claimed AS (
  SELECT id FROM webhook_deliveries
  WHERE status = 'PENDING' AND next_attempt_at <= NOW()
  ORDER BY next_attempt_at ASC
  LIMIT 25
  FOR UPDATE SKIP LOCKED
)
UPDATE webhook_deliveries d
SET status = 'PROCESSING', locked_at = NOW()
FROM claimed c
WHERE d.id = c.id
RETURNING d.*;
\`\`\``,
    highlightsTr: [
      'Ayrı bir broker gerektirmeden ACID garantili olay teslimatı',
      'İdempotency key ile yinelenen teslimat koruması',
      'Her uç nokta için zaman damgalı HMAC-SHA256 imza başlığı',
    ],
    highlightsEn: [
      'ACID-guaranteed delivery without operating an external broker',
      'Idempotency keys preventing duplicate downstream side effects',
      'Timestamped HMAC-SHA256 signing headers per subscriber endpoint',
    ],
    category: 'SYSTEMS',
    techStack: ['Node.js', 'TypeScript', 'PostgreSQL', 'Docker', 'OpenTelemetry'],
    coverImage: '/projects/sentinelmq.png',
    liveUrl: 'https://sentinelmq.cankoroot.dev/',
    githubUrl: 'https://github.com/cankoroot/sentinelmq',
    year: 2025,
    status: 'Production',
    metrics: [
      { labelTr: 'Başarılı Teslimat', labelEn: 'Delivery Rate', value: '99.94%' },
      { labelTr: 'İşçi Gecikmesi', labelEn: 'Claim Latency', value: '14 ms' },
      { labelTr: 'Aylık Mesaj', labelEn: 'Monthly Webhooks', value: '1.8M' },
    ],
    whyIBuiltItTr:
      'Sırf güvenilir webhook göndermek için gece yarısı RabbitMQ ayakta tutmaktan sıkılıp SKIP LOCKED ile kendi küçük motorumu yazdım.',
    whyIBuiltItEn:
      'Got tired of babysitting a separate message broker just for reliable webhooks, so I wrote a tiny ACID relay on SKIP LOCKED.',
    stickerEnabled: true,
    stickerText: 'Self-hosted',
    stickerColor: 'emerald',
    featured: true,
    published: true,
    sortOrder: 2,
  },
  {
    id: '0194b100-0003-7000-8000-000000000003',
    slug: 'vela-mobile',
    titleTr: 'Vela Mobile',
    titleEn: 'Vela Mobile',
    taglineTr: 'Sıfır ağ bağlantısında bile deterministik çalışan Flutter saha motoru.',
    taglineEn: 'Deterministic offline-first Flutter engine built for zero-signal floors.',
    summaryTr:
      'İnternet bağlantısının kesintili olduğu tesislerde çalışan teknik ekipler için Flutter ile geliştirilen mobil uygulama. Tüm iş emirleri yerel SQLite veritabanına yazılır ve bağlantı geldiğinde çakışma kontrollü olarak sunucuyla eşitlenir.',
    summaryEn:
      'A Flutter mobile app built for maintenance teams working in low-connectivity facilities. Work orders persist to local SQLite first and reconcile with the server through a conflict-aware delta protocol once online.',
    architectureTr: `## Yerel Önce Yazma Döngüsü

Her kullanıcı değişikliği hem yerel durum tablosuna hem de sıralı bir \`mutation_outbox\` kuyruğuna aynı işlem (transaction) içinde eklenir.

- Sunucu yanıtları \`cursor\` tabanlı delta paketleri olarak alınır.
- Alan bazlı sürüm numaraları (field version) sayesinde iki teknisyenin farklı alanları düzenlemesi veri kaybına yol açmaz.`,
    architectureEn: `## Local-First Write Loop

Every user mutation writes both to the local entity table and an ordered \`mutation_outbox\` queue inside a single SQLite transaction.

- Server deltas are pulled using opaque monotonic cursors.
- Field-level revision stamps prevent silent overwrites when two technicians update distinct attributes.`,
    highlightsTr: [
      'Ağ kesintisinde sıfır veri kaybı için SQLite outbox mimarisi',
      'Barkod tarama ve sıkıştırılmış fotoğraf yükleme kuyruğu',
      'React Native / Web destek ekibi paneliyle paylaşılan ortak API şeması',
    ],
    highlightsEn: [
      'SQLite outbox architecture preventing data loss during dead zones',
      'Barcode scanning paired with a background compressed photo uploader',
      'Shared OpenAPI contract consumed by the React Native companion view',
    ],
    category: 'MOBILE',
    techStack: ['Flutter', 'Dart', 'SQLite', 'React Native', 'REST', 'TypeScript'],
    coverImage: '/projects/vela-mobile.png',
    liveUrl: null,
    githubUrl: 'https://github.com/cankoroot/vela-mobile',
    year: 2025,
    status: 'Production',
    metrics: [
      { labelTr: 'Soğuk Açılış', labelEn: 'Cold Start', value: '620 ms' },
      { labelTr: 'Eşitleme Çakışması', labelEn: 'Sync Conflicts', value: '< 0.2%' },
      { labelTr: 'Aktif Saha Cihazı', labelEn: 'Active Devices', value: '340+' },
    ],
    featured: true,
    published: true,
    sortOrder: 3,
  },
  {
    id: '0194b100-0004-7000-8000-000000000004',
    slug: 'aethersync',
    titleTr: 'AetherSync',
    titleEn: 'AetherSync',
    taglineTr: 'pgvector ve tsvector birleşimli, kaynak doğrulamalı olay arama motoru.',
    taglineEn: 'Citation-grounded incident search merging pgvector and tsvector.',
    summaryTr:
      'Geçmiş olay raporlarını ve runbook dokümanlarını anahtar kelime (BM25/tsvector) ve vektör benzerliği ile birlikte tarayan, destek mühendislerine kaynak doğrulamalı özet sunan iç araç.',
    summaryEn:
      'An internal triage tool combining PostgreSQL full-text search (tsvector) with vector similarity to surface grounded runbook excerpts for on-call engineers.',
    architectureTr: `## Kaynak Doğrulamalı Arama

Yalnızca anlamsal benzerlik kullanmak hata kodlarında yanlış eşleşmelere yol açtığı için, PostgreSQL \`pgvector\` ve Türkçe/İngilizce tam metin indeksleri Reciprocal Rank Fusion (RRF) ile birleştirilir.`,
    architectureEn: `## Grounded Hybrid Retrieval

Because pure vector search can miss exact error codes, PostgreSQL \`pgvector\` similarity is blended with full-text search using Reciprocal Rank Fusion (RRF).`,
    highlightsTr: [
      'PostgreSQL içinde tek veritabanıyla hibrit metin + vektör arama',
      'Her öneri için doğrudan kaynak satır bağlantısı ve güven etiketi',
      'PII temizleme filtresinden geçirilmiş günlük dizinleme hattı',
    ],
    highlightsEn: [
      'Single-database hybrid full-text and vector retrieval on PostgreSQL',
      'Direct citation links and confidence tiers for every suggested snippet',
      'Pre-indexing PII scrubbing pass before embedding generation',
    ],
    category: 'AI',
    techStack: ['TypeScript', 'Next.js', 'PostgreSQL', 'pgvector', 'Node.js'],
    coverImage: '/projects/aethersync.png',
    liveUrl: null,
    githubUrl: 'https://github.com/cankoroot/aethersync',
    year: 2026,
    status: 'Beta',
    metrics: [
      { labelTr: 'İlk Yanıt Süresi', labelEn: 'Retrieval p95', value: '290 ms' },
      { labelTr: 'Top-5 İsabet', labelEn: 'Recall@5', value: '91%' },
      { labelTr: 'Dizinli Runbook', labelEn: 'Indexed Docs', value: '2.4k' },
    ],
    featured: false,
    published: true,
    sortOrder: 4,
  },
  {
    id: '0194b100-0005-7000-8000-000000000005',
    slug: 'helios-grid',
    titleTr: 'Helios Grid',
    titleEn: 'Helios Grid',
    taglineTr: 'Tek InstancedMesh çağrısında 60 FPS WebGL enerji şebekesi topolojisi.',
    taglineEn: '60 FPS WebGL grid topology rendered in a single InstancedMesh pass.',
    summaryTr:
      'Bölgesel enerji tüketimi ve güneş paneli üretim dengesini saatlik dilimler halinde üç boyutlu düğüm-kenar düzlemi üzerinde incelemeyi sağlayan düşük çekirdek yüklü tarayıcı aracı.',
    summaryEn:
      'A lightweight browser visualizer allowing analysts to scrub hourly regional demand and solar generation across a 3D node-edge grid plane.',
    architectureTr: `## Çizim Bütçesi

Tüm düğüm sütunları tek bir \`InstancedMesh\` çağrısıyla çizilir; cihaz hareket tercihine (\`prefers-reduced-motion\`) göre geçişler otomatik olarak statik kipe düşer.`,
    architectureEn: `## Render Budget

All grid nodes render inside a single \`InstancedMesh\` draw call and degrade gracefully to a static projection when \`prefers-reduced-motion\` is enabled.`,
    highlightsTr: [
      'Tek InstancedMesh ile 60 FPS altında yüzlerce düğüm',
      'Karanlık/açık tema duyarlı monokrom shader paleti',
      'WebGL desteklemeyen cihazlar için erişilebilir SVG özet tablosu',
    ],
    highlightsEn: [
      'Hundreds of live grid nodes rendered inside a single InstancedMesh',
      'Monochrome custom shaders respecting light and dark surfaces',
      'Accessible SVG fallback summary for devices without WebGL',
    ],
    category: 'CREATIVE_3D',
    techStack: ['Three.js', 'React Three Fiber', 'GLSL', 'TypeScript', 'Next.js'],
    coverImage: '/projects/helios-grid.png',
    liveUrl: 'https://helios.cankoroot.dev',
    githubUrl: 'https://github.com/cankoroot/helios-grid',
    year: 2025,
    status: 'Prototype',
    metrics: [
      { labelTr: 'Çizim Çağrısı', labelEn: 'Draw Calls', value: '6' },
      { labelTr: 'Hedef Kare Hızı', labelEn: 'Frame Target', value: '60 fps' },
      { labelTr: 'İlk JS Yükü', labelEn: 'Scene Bundle', value: '148 KB' },
    ],
    featured: false,
    published: true,
    sortOrder: 5,
  },
  {
    id: '0194b100-0006-7000-8000-000000000006',
    slug: 'modula-cli',
    titleTr: 'Modula CLI',
    titleEn: 'Modula CLI',
    taglineTr: '72 ms açılışlı, Zod doğrulamalı ve dry-run güvenli monorepo CLI.',
    taglineEn: '72 ms cold-start monorepo CLI with Zod manifests and dry-run diffs.',
    summaryTr:
      'Yeni Next.js, Node.js veya Flutter paketleri oluşturulurken ESLint, TypeScript strict ayarları ve CI iş akışlarını tek komutla tutarlı şekilde üreten komut satırı aracı.',
    summaryEn:
      'A CLI utility that generates consistent ESLint, strict TypeScript, and CI workflow baselines whenever new Next.js, Node.js, or Flutter packages are added to a repository.',
    architectureTr: `## Sıfır Sürpriz Şablonlama

Şablon manifestosu Zod ile doğrulanır; var olan dosyaların üzerine yazmadan önce her zaman \`dry-run\` diff çıktısı gösterir.`,
    architectureEn: `## Safe Template Generation

Template manifests are validated with Zod before execution, and every run offers a \`dry-run\` diff before touching existing files.`,
    highlightsTr: [
      'Deterministik dosya üretimi ve dry-run diff önizlemesi',
      'Sürüm yükseltmelerinde otomatik changelog taslağı oluşturma',
      'Minimum bağımlılık ile 80 ms altında soğuk başlangıç',
    ],
    highlightsEn: [
      'Deterministic scaffolding with dry-run diff previews',
      'Automated changelog entry drafts tied to package tags',
      'Sub-80ms cold startup thanks to a minimal dependency graph',
    ],
    category: 'SYSTEMS',
    techStack: ['TypeScript', 'Node.js', 'Zod', 'GitHub Actions'],
    coverImage: '/projects/modula-cli.png',
    liveUrl: null,
    githubUrl: 'https://github.com/cankoroot/modula-cli',
    year: 2024,
    status: 'Open Source',
    metrics: [
      { labelTr: 'Başlangıç Süresi', labelEn: 'Startup', value: '72 ms' },
      { labelTr: 'Şablon Sayısı', labelEn: 'Templates', value: '8' },
      { labelTr: 'Birim Test', labelEn: 'Unit Coverage', value: '94%' },
    ],
    featured: false,
    published: true,
    sortOrder: 6,
  },
];

export const MOCK_POSTS: MockPostRecord[] = [
  {
    id: '0194b200-0001-7000-8000-000000000001',
    slug: 'postgresql-skip-locked-queue',
    titleTr: 'PostgreSQL FOR UPDATE SKIP LOCKED ile Öngörülebilir İş Kuyruğu',
    titleEn: 'Building Predictable Job Queues with PostgreSQL SKIP LOCKED',
    excerptTr:
      'Orta ölçekli arka uç servislerinde ayrı bir broker kurmadan ACID uyumlu, kilitlenmeyen ve gözlemlenebilir bir görev kuyruğu nasıl tasarlanır?',
    excerptEn:
      'How to run an ACID-compliant, lock-free, observable background queue on PostgreSQL before you actually need a dedicated broker.',
    contentTr: `Çoğu web projesi hayatının ilk yıllarında ek bir Kafka veya RabbitMQ kümesine ihtiyaç duymaz. Zaten çalışan PostgreSQL veritabanınız, doğru indeks ve satır kilitleme stratejisiyle saniyede yüzlerce işi güvenle dağıtabilir.

## Ne Zaman PostgreSQL Yeterlidir?

İş hacminiz saniyede binlerce kalıcı mesajı aşmıyorsa ve asıl önceliğiniz veri tutarlılığı ise, veritabanı tabanlı kuyruk operasyonel karmaşıklığı ciddi biçimde azaltır. Sipariş kaydı ile fatura e-postası görevini **aynı transaction** içinde oluşturabilmek çift yazma (dual-write) hatasını kökten engeller.

### Temel Tablo Tasarımı

Kısmi indeks (partial index) kullanarak yalnızca bekleyen satırların dizinlenmesini sağlayın. Böylece milyonlarca tamamlanmış geçmiş kayıt işçinin tarama maliyetini artırmaz.

\`\`\`sql
CREATE TABLE job_queue (
  id UUID PRIMARY KEY,
  kind TEXT NOT NULL,
  payload JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING',
  attempts INT NOT NULL DEFAULT 0,
  run_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  locked_at TIMESTAMPTZ
);

CREATE INDEX idx_job_queue_pending
  ON job_queue (run_at ASC)
  WHERE status = 'PENDING';
\`\`\`

## Kilit Çatışmasını Önlemek

Birden fazla işçi aynı anda \`SELECT\` çalıştırdığında \`FOR UPDATE SKIP LOCKED\` komutu o an başka bir işçinin kilitlediği satırları atlayarak doğrudan bir sonraki uygun işe geçer.

\`\`\`ts
export interface ClaimedJob {
  id: string;
  kind: string;
  payload: unknown;
  attempts: number;
}

export async function claimNextBatch(
  query: <T>(sql: string, params?: unknown[]) => Promise<T[]>,
  limit = 10
): Promise<ClaimedJob[]> {
  return query<ClaimedJob>(
    \`WITH next_jobs AS (
       SELECT id FROM job_queue
       WHERE status = 'PENDING' AND run_at <= NOW()
       ORDER BY run_at ASC
       LIMIT $1
       FOR UPDATE SKIP LOCKED
     )
     UPDATE job_queue j
     SET status = 'RUNNING', locked_at = NOW(), attempts = j.attempts + 1
     FROM next_jobs n
     WHERE j.id = n.id
     RETURNING j.id, j.kind, j.payload, j.attempts;\`,
    [limit]
  );
}
\`\`\`

### Zombi İşleri Temizleme

Bir işçi süreci beklenmedik şekilde sonlanırsa \`locked_at\` alanı belirli bir eşiği geçen satırlar periyodik bir bakım göreviyle yeniden \`PENDING\` durumuna alınmalıdır. Üstel geri çekilme (exponential backoff) ve maksimum deneme limiti de aynı SQL içinde güvenle uygulanabilir.

## Sonuç

Önce basit ve denetlenebilir olanı seçin. Gerçek ölçüm darboğazı gösterdiğinde özel bir broker'a geçmek, ilk günden iki farklı dağıtık sistemi eşitlemeye çalışmaktan her zaman daha ucuzdur.`,
    contentEn: `Most web applications do not need a dedicated RabbitMQ or Kafka cluster in year one. With the right partial index and row-locking semantics, the PostgreSQL instance you already operate can dispatch hundreds of reliable jobs per second.

## When Is PostgreSQL Enough?

If throughput stays below a few thousand durable messages per second and transactional integrity matters most, a table-backed queue cuts operational overhead sharply. Inserting an order row and enqueueing its receipt job inside the **same database transaction** eliminates dual-write drift altogether.

### Lean Table Layout

Add a partial index covering only pending rows so millions of historical completions never slow down worker polls.

\`\`\`sql
CREATE TABLE job_queue (
  id UUID PRIMARY KEY,
  kind TEXT NOT NULL,
  payload JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING',
  attempts INT NOT NULL DEFAULT 0,
  run_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  locked_at TIMESTAMPTZ
);

CREATE INDEX idx_job_queue_pending
  ON job_queue (run_at ASC)
  WHERE status = 'PENDING';
\`\`\`

## Avoiding Lock Contention

When several workers poll concurrently, \`FOR UPDATE SKIP LOCKED\` skips rows currently locked by sibling workers and immediately grabs the next available task.

\`\`\`ts
export interface ClaimedJob {
  id: string;
  kind: string;
  payload: unknown;
  attempts: number;
}

export async function claimNextBatch(
  query: <T>(sql: string, params?: unknown[]) => Promise<T[]>,
  limit = 10
): Promise<ClaimedJob[]> {
  return query<ClaimedJob>(
    \`WITH next_jobs AS (
       SELECT id FROM job_queue
       WHERE status = 'PENDING' AND run_at <= NOW()
       ORDER BY run_at ASC
       LIMIT $1
       FOR UPDATE SKIP LOCKED
     )
     UPDATE job_queue j
     SET status = 'RUNNING', locked_at = NOW(), attempts = j.attempts + 1
     FROM next_jobs n
     WHERE j.id = n.id
     RETURNING j.id, j.kind, j.payload, j.attempts;\`,
    [limit]
  );
}
\`\`\`

### Reclaiming Stale Locks

If a worker crashes mid-flight, a periodic reaper task moves rows whose \`locked_at\` timestamp exceeded the visibility timeout back to \`PENDING\`. Exponential backoff and dead-letter transitions fit cleanly into the same SQL boundary.

## Closing Note

Start with the simplest durable primitive you can reason about. Moving to a specialized broker once metrics justify it is far cheaper than maintaining dual-write consistency on day one.`,
    type: 'ARTICLE',
    tags: ['PostgreSQL', 'Systems', 'TypeScript', 'Backend'],
    readingTimeMin: 6,
    sourceName: null,
    sourceUrl: null,
    featured: true,
    published: true,
    publishedAt: '2026-11-18T09:00:00.000Z',
  },
  {
    id: '0194b200-0002-7000-8000-000000000002',
    slug: 'offline-delta-sync-flutter',
    titleTr: 'Çevrimdışı Öncelikli Flutter Uygulamalarında Delta Eşitleme',
    titleEn: 'Deterministic Delta Sync for Offline-First Flutter Apps',
    excerptTr:
      'Saha uygulamalarında ağ kopmalarına dayanıklı outbox kuyruğu, cursor tabanlı senkronizasyon ve çakışma stratejileri.',
    excerptEn:
      'Designing resilient outbox queues, cursor-based delta pulls, and field-level conflict handling in Flutter.',
    contentTr: `Mobil cihazlarda ağ bağlantısını garanti varsaymak, kullanıcıların bodrum katlarda veya fabrika sahalarında veri kaybetmesine neden olur. İyi bir çevrimdışı mimaride arayüz ağla değil, yerel veritabanıyla konuşur.

## Outbox Deseni ile Güvenli Yazma

Kullanıcı bir iş emrini güncellediğinde iki işlem aynı SQLite transaction bloğunda yapılır: yerel tablo güncellenir ve \`outbox\` tablosuna idempotent bir olay kaydı bırakılır.

\`\`\`dart
Future<void> saveInspectionNote({
  required String orderId,
  required String note,
  required int baseRevision,
}) async {
  final mutationId = generateUuidV7();
  await db.transaction((txn) async {
    await txn.update(
      'work_orders',
      {'note': note, 'sync_state': 'pending'},
      where: 'id = ?',
      whereArgs: [orderId],
    );
    await txn.insert('mutation_outbox', {
      'id': mutationId,
      'entity_id': orderId,
      'payload': jsonEncode({
        'note': note,
        'baseRevision': baseRevision,
      }),
      'created_at': DateTime.now().toUtc().toIso8601String(),
    });
  });
}
\`\`\`

### İdempotent Sunucu Uç Noktası

Aynı \`mutationId\` ağ zaman aşımı nedeniyle iki kez gönderilirse sunucu ikinci isteği sessizce başarıyla karşılamalı ve önceki sonucu döndürmelidir.

## Çakışma Yönetimi

"Son yazan kazanır" yaklaşımı saha notları gibi önemli alanlarda sessiz veri kaybı yaratır. Değiştirilen alanları ayrı revision damgalarıyla takip etmek, bir kullanıcının durum güncellerken diğerinin not eklemesine izin verir.`,
    contentEn: `Assuming steady connectivity on mobile leads to lost work the moment a technician enters a basement or warehouse. In a local-first architecture, the UI reads and writes solely against the local database.

## Reliable Writes with the Outbox Pattern

Whenever a user edits a work order, two writes happen atomically inside one SQLite transaction: updating the local row and appending an idempotent mutation to \`mutation_outbox\`.

\`\`\`dart
Future<void> saveInspectionNote({
  required String orderId,
  required String note,
  required int baseRevision,
}) async {
  final mutationId = generateUuidV7();
  await db.transaction((txn) async {
    await txn.update(
      'work_orders',
      {'note': note, 'sync_state': 'pending'},
      where: 'id = ?',
      whereArgs: [orderId],
    );
    await txn.insert('mutation_outbox', {
      'id': mutationId,
      'entity_id': orderId,
      'payload': jsonEncode({
        'note': note,
        'baseRevision': baseRevision,
      }),
      'created_at': DateTime.now().toUtc().toIso8601String(),
    });
  });
}
\`\`\`

### Idempotent Server Endpoints

If a flaky network causes the client to replay the same \`mutationId\`, the backend recognizes the key and returns the prior acknowledgement without applying the mutation twice.

## Conflict Resolution

Blind last-write-wins silently drops technician notes. Tracking field-level revision stamps lets one device advance status while another attaches an inspection remark without stepping on each other.`,
    type: 'ARTICLE',
    tags: ['Flutter', 'Dart', 'Mobile', 'SQLite'],
    readingTimeMin: 5,
    sourceName: null,
    sourceUrl: null,
    featured: true,
    published: true,
    publishedAt: '2026-10-29T10:30:00.000Z',
  },
  {
    id: '0194b200-0003-7000-8000-000000000003',
    slug: 'nextjs-server-actions-security',
    titleTr: 'Next.js Server Actions için Güvenlik Sınırları',
    titleEn: 'Security Boundaries for Next.js Server Actions',
    excerptTr:
      'Her Server Action herkese açık bir HTTP POST uç noktasıdır. Şema doğrulama, oran sınırlama ve fail-closed yetki kontrolleri.',
    excerptEn:
      'Every Server Action is a public HTTP POST endpoint. Practical patterns for schema validation, rate limiting, and fail-closed auth.',
    contentTr: `Server Actions geliştirici deneyimini hızlandırır; ancak TypeScript tipleri çalışma zamanı güvenliği sağlamaz. İstemci tarafında gizlenen bir buton, o aksiyonun doğrudan çağrılmasını engellemez.

## Üç Temel Kontrol Listesi

1. **Girdi doğrulama:** \`FormData\` veya JSON yükünü her zaman Zod ile sunucuda parse edin.
2. **Yetki doğrulama:** Oturum kontrolünü aksiyonun ilk satırında çalıştırın ve kimlik yoksa varsayılan olarak reddedin (fail-closed).
3. **Veri minimasyonu:** Hata mesajlarında yığın izi (stack trace) veya veritabanı kısıtlama ayrıntısı döndürmeyin.

\`\`\`ts
'use server';

export async function updateStatusStub(): Promise<{ ok: false; status: 401 }> {
  // Auth session verification must happen before touching any repository.
  return { ok: false, status: 401 };
}
\`\`\`

### İstek Sınırlama ve Gizlilik

Kötüye kullanımı engellemek için IP adresini ham olarak veritabanına yazmak yerine, salt eklenmiş SHA-256 özetini yalnızca kısa ömürlü bellek içi pencerede tutmak hem hız hem de KVKK uyumu açısından dengeli bir yaklaşımdır.`,
    contentEn: `Server Actions streamline form mutations, yet TypeScript signatures disappear at runtime. Hiding a button in React never prevents someone from invoking the underlying POST endpoint directly.

## Three Non-Negotiable Checks

1. **Runtime validation:** Always parse \`FormData\` or JSON payloads server-side with Zod.
2. **Fail-closed authorization:** Verify the caller session on the first line and reject by default when unauthenticated.
3. **Minimal error surfaces:** Never leak stack traces, SQL states, or internal constraint names back to clients.

\`\`\`ts
'use server';

export async function updateStatusStub(): Promise<{ ok: false; status: 401 }> {
  // Auth session verification must happen before touching any repository.
  return { ok: false, status: 401 };
}
\`\`\`

### Rate Limiting Without Excess PII

For public contact forms, hashing the client IP with a server salt using SHA-256 inside an evicting in-memory sliding window curbs automated spam without storing raw IP addresses in PostgreSQL.`,
    type: 'ARTICLE',
    tags: ['Next.js', 'Security', 'TypeScript', 'KVKK'],
    readingTimeMin: 4,
    sourceName: null,
    sourceUrl: null,
    featured: false,
    published: true,
    publishedAt: '2026-10-04T08:15:00.000Z',
  },
  {
    id: '0194b200-0004-7000-8000-000000000004',
    slug: 'swiss-grid-design-tokens',
    titleTr: 'Tailwind CSS v4 ile İsviçre Izgarası Tasarım Tokenları',
    titleEn: 'Structuring Swiss-Grid Design Tokens in Tailwind CSS v4',
    excerptTr:
      'Özel renk paleti, ince çizgi (hairline) hiyerarşisi ve çift tema yüzeylerini CSS-first @theme bloğunda düzenli tutma.',
    excerptEn:
      'Organizing restrained color surfaces, hairline rules, and dual-theme typography using Tailwind CSS v4 @theme blocks.',
    contentTr: `Minimal bir portfolyoda kalite farkını belirleyen unsur efekt sayısı değil, tipografik oran ve boşluk tutarlılığıdır. Tailwind CSS v4 ile tüm tasarım sözleşmesi doğrudan CSS içinde tanımlanabilir.

## Semantik Yüzey Değişkenleri

Doğrudan \`bg-zinc-900\` serpiştirmek yerine \`--surface\`, \`--ink\` ve \`--hairline\` gibi anlamsal değişkenler kullanmak karanlık/aydınlık tema geçişini sadeleştirir.

\`\`\`css
@theme inline {
  --color-canvas: var(--canvas);
  --color-surface: var(--surface);
  --color-ink: var(--ink);
  --color-ink-muted: var(--ink-muted);
  --color-rule: var(--rule);
}
\`\`\`

### Kontrast Disiplini

İnce çizgiler yalnızca dekoratif olduğunda düşük opaklıkta tutulmalıdır. Metin kontrastı her iki temada da en az WCAG AA oranını karşılamalıdır.`,
    contentEn: `In restrained editorial layouts, craft shows up in typographic rhythm and alignment rather than ornamental glow. Tailwind CSS v4 lets the entire design contract live directly inside CSS.

## Semantic Surface Tokens

Naming tokens after intent (\`--canvas\`, \`--surface\`, \`--ink\`, \`--rule\`) instead of literal grays makes dual-theme maintenance calm and predictable.

\`\`\`css
@theme inline {
  --color-canvas: var(--canvas);
  --color-surface: var(--surface);
  --color-ink: var(--ink);
  --color-ink-muted: var(--ink-muted);
  --color-rule: var(--rule);
}
\`\`\`

### Contrast Discipline

Keep hairlines subtle only for structural separation. Body copy, labels, and interactive focus rings should stay comfortably readable across both themes.`,
    type: 'ARTICLE',
    tags: ['CSS', 'Tailwind', 'Design Systems', 'UI'],
    readingTimeMin: 4,
    sourceName: null,
    sourceUrl: null,
    featured: false,
    published: true,
    publishedAt: '2026-09-12T12:00:00.000Z',
  },
  {
    id: '0194b200-0005-7000-8000-000000000005',
    slug: 'prisma-7-driver-adapter-runtime',
    titleTr: 'Prisma 7 ile Açık Sürücü Bağdaştırıcı (Driver Adapter) Dönemi',
    titleEn: 'Prisma 7 Standardizes Explicit Driver Adapters',
    excerptTr:
      'Yeni prisma.config.ts yapısı ve @prisma/adapter-pg yaklaşımı serverless soğuk başlangıç ve paket boyutlarına ne getiriyor?',
    excerptEn:
      'What the prisma.config.ts workflow and @prisma/adapter-pg pattern mean for serverless deployments and bundle hygiene.',
    contentTr: `## Özet

Prisma 7 ile birlikte veritabanı bağlantı adresi \`schema.prisma\` dosyasından çıkarılıp \`prisma.config.ts\` içine taşınıyor ve çalışma zamanında \`@prisma/adapter-pg\` gibi açık sürücü bağdaştırıcıları kullanılıyor.

## Neden Önemli?

- Şema dosyası saf veri modelini temsil eder; ortam değişkenleri yalnızca konfigürasyon katmanında yaşar.
- Üretilen istemci doğrudan proje içine (\`src/generated/prisma\`) yazılarak bundler uyumsuzlukları azalır.
- Bağlantı havuzu (` + '`pg.Pool`' + `) yönetimi tamamen uygulama geliştiricisinin kontrolündedir.`,
    contentEn: `## Summary

Prisma 7 moves datasource URLs out of \`schema.prisma\` into \`prisma.config.ts\` and promotes explicit driver adapters like \`@prisma/adapter-pg\` at runtime.

## Why It Matters

- Schema files focus strictly on data modeling while connection configuration stays in TypeScript.
- Generating the client inside \`src/generated/prisma\` improves transparency across modern bundlers.
- Connection pooling via \`pg.Pool\` stays explicitly configured in application code.`,
    type: 'NEWS',
    tags: ['Prisma', 'PostgreSQL', 'Node.js'],
    readingTimeMin: 2,
    sourceName: 'Prisma Documentation',
    sourceUrl: 'https://www.prisma.io/docs',
    featured: false,
    published: true,
    publishedAt: '2026-12-02T14:00:00.000Z',
  },
  {
    id: '0194b200-0006-7000-8000-000000000006',
    slug: 'react-19-server-boundaries',
    titleTr: 'React 19 Uygulamalarında Sunucu ve İstemci Sınırlarını Netleştirmek',
    titleEn: 'Clarifying Server and Client Boundaries in React 19',
    excerptTr:
      'Form aksiyonları, iyimser güncellemeler ve istemci paket boyutunu küçük tutmak için pratik bileşen ayrımı notları.',
    excerptEn:
      'Practical component partitioning notes around Server Actions, progressive enhancement, and smaller client bundles.',
    contentTr: `## Özet

React 19'un yerleşik \`useActionState\` ve form durum kancaları, ek bir durum kütüphanesine ihtiyaç duymadan istemci-sunucu etkileşimlerini sadeleştiriyor.

## Pratik Çıkarım

- Veri okuma, Markdown işleme ve sır erişimini \`server-only\` modüllerinde tutun.
- İstemci bileşenlerini yalnızca etkileşim gereken yaprak düğümlere (filtre çubukları, diyaloglar, kopyalama butonları) indirin.
- Progressive enhancement sayesinde iletişim formları JavaScript geç yüklense dahi anlamlı hata durumlarıyla çalışır.`,
    contentEn: `## Summary

Built-in hooks such as \`useActionState\` in React 19 simplify form mutations and server round-trips without layering extra state libraries onto every route.

## Practical Takeaway

- Keep database queries, Markdown rendering, and secrets inside \`server-only\` modules.
- Push \`'use client'\` boundaries down to interactive leaves such as filters, dialogs, and copy controls.
- Lean on explicit server validation states so public forms stay predictable under slow networks.`,
    type: 'NEWS',
    tags: ['React', 'Next.js', 'Architecture'],
    readingTimeMin: 2,
    sourceName: 'React Blog',
    sourceUrl: 'https://react.dev/blog',
    featured: false,
    published: true,
    publishedAt: '2026-11-24T11:00:00.000Z',
  },
];

export const MOCK_CHANGELOGS: MockChangelogRecord[] = [
  {
    id: '0194b300-0001-7000-8000-000000000001',
    version: 'v1.4.0',
    titleTr: 'Prisma 7 ve Repository Soyutlama Katmanı',
    titleEn: 'Prisma 7 & Repository Abstraction Layer',
    summaryTr:
      'Veritabanı bağlantısı olmadan da tam işlevli çalışan mock repository ve PostgreSQL uyumlu Prisma 7 katmanı eklendi.',
    summaryEn:
      'Introduced a dual-mode repository layer supporting both zero-config mock data and PostgreSQL via Prisma 7.',
    detailsTr:
      'RLS politikaları prisma/rls-policies.sql dosyasında belgelendi; contact_messages tablosu anon ve authenticated rollere tamamen kapatıldı.',
    detailsEn:
      'Documented Row Level Security policies in prisma/rls-policies.sql with contact_messages locked down from anon and authenticated roles.',
    type: 'FEATURE',
    tags: ['Prisma', 'PostgreSQL', 'Architecture'],
    published: true,
    releasedAt: '2026-12-20T15:00:00.000Z',
  },
  {
    id: '0194b300-0002-7000-8000-000000000002',
    version: 'v1.3.2',
    titleTr: 'Shiki JS Regex Motoru Geçişi',
    titleEn: 'Migrated Syntax Highlighting to Shiki JS Engine',
    summaryTr:
      'Sunucu tarafı Markdown boru hattında WASM paketleme riskini ortadan kaldırmak için Shiki JavaScript regex motoruna geçildi.',
    summaryEn:
      'Switched the server-side Markdown pipeline to Shiki with the JavaScript regex engine to eliminate WASM bundling friction.',
    detailsTr:
      'rehype-sanitize adımı Shiki sözdizimi renklendirmesinden önce çalıştırılarak XSS yüzeyi kapalı tutuldu.',
    detailsEn:
      'Ordered rehype-sanitize strictly prior to Shiki highlighting to block raw HTML injection while preserving syntax spans.',
    type: 'IMPROVEMENT',
    tags: ['Markdown', 'Shiki', 'Security'],
    published: true,
    releasedAt: '2026-12-12T10:00:00.000Z',
  },
  {
    id: '0194b300-0003-7000-8000-000000000003',
    version: 'v1.3.1',
    titleTr: 'Türkçe Başlık Kimlikleri (Slug) Düzeltmesi',
    titleEn: 'Fixed Turkish Character Transliteration in Heading Slugs',
    summaryTr:
      'İçindekiler bağlantılarında ç, ğ, ı, İ, ö, ş, ü karakterlerinin tutarlı ASCII kimliklere dönüştürülmesi sağlandı.',
    summaryEn:
      'Normalized Turkish diacritics (ç, ğ, ı, İ, ö, ş, ü) into stable ASCII anchors for table-of-contents links.',
    detailsTr: null,
    detailsEn: null,
    type: 'FIX',
    tags: ['i18n', 'Accessibility'],
    published: true,
    releasedAt: '2026-12-01T14:20:00.000Z',
  },
  {
    id: '0194b300-0004-7000-8000-000000000004',
    version: 'v1.3.0',
    titleTr: 'KVKK Veri Minimasyonu ve İstek Sınırlama',
    titleEn: 'KVKK Data Minimization & Rate Limiting',
    summaryTr:
      'İletişim formu aksiyonu ham IP kaydetmeden bellek içi SHA-256 kayan pencere sınırlamasına ve 365 günlük saklama işaretine geçirildi.',
    summaryEn:
      'Updated the contact Server Action to use salted in-memory SHA-256 rate limiting with 365-day expiration timestamps and zero raw IP storage.',
    detailsTr: null,
    detailsEn: null,
    type: 'FEATURE',
    tags: ['KVKK', 'Privacy', 'Server Actions'],
    published: true,
    releasedAt: '2026-11-21T09:45:00.000Z',
  },
  {
    id: '0194b300-0005-7000-8000-000000000005',
    version: 'v1.2.4',
    titleTr: 'pgvector ile Hibrit Arama Deney Notları',
    titleEn: 'Hybrid Retrieval Notes with pgvector & tsvector',
    summaryTr:
      'AetherSync prototipinde tam metin ve vektör skorlarını Reciprocal Rank Fusion ile birleştirirken gözlemlenen isabet artışları belgelendi.',
    summaryEn:
      'Recorded recall gains observed while combining PostgreSQL full-text search and pgvector scores with Reciprocal Rank Fusion.',
    detailsTr: null,
    detailsEn: null,
    type: 'LEARNING',
    tags: ['PostgreSQL', 'AI', 'Search'],
    published: true,
    releasedAt: '2026-11-05T16:10:00.000Z',
  },
  {
    id: '0194b300-0006-7000-8000-000000000006',
    version: 'v1.2.0',
    titleTr: 'İki Dilli Rotalama (/tr ve /en)',
    titleEn: 'Bilingual Route Structure (/tr and /en)',
    summaryTr:
      'Tüm sayfalar ve sözlük girdileri Türkçe ve İngilizce olarak ayrıştırıldı; dil geçişinde geçerli alt rota korunur.',
    summaryEn:
      'Structured routes and UI dictionaries across Turkish and English while preserving sub-route context on language switches.',
    detailsTr: null,
    detailsEn: null,
    type: 'FEATURE',
    tags: ['i18n', 'Next.js'],
    published: true,
    releasedAt: '2026-10-18T11:30:00.000Z',
  },
  {
    id: '0194b300-0007-7000-8000-000000000007',
    version: 'v1.1.0',
    titleTr: 'PostgreSQL Partial Index ve Vacuum Notları',
    titleEn: 'Study Notes: Partial Indexes & Bloat Control',
    summaryTr:
      'Sık güncellenen kuyruk tablolarında autovacuum eşiklerini ayarlamanın indeks tarama sürelerine etkisi incelendi.',
    summaryEn:
      'Measured how tuning autovacuum thresholds on high-churn queue tables keeps partial index scans predictable.',
    detailsTr: null,
    detailsEn: null,
    type: 'LEARNING',
    tags: ['PostgreSQL', 'Performance'],
    published: true,
    releasedAt: '2026-09-29T13:00:00.000Z',
  },
];
