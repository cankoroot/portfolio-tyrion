import type {
  ArchitectureGraphData,
  Locale,
  PlaygroundPresetId,
  ProjectAdr,
  ProjectGalleryItem,
} from '@/types/content';

export const ARCHITECTURE_GRAPHS: Record<string, ArchitectureGraphData> = {
  kuzeypulse: {
    nodes: [
      {
        id: 'otel',
        code: '01',
        label: 'OTEL INGEST',
        protocol: 'OTLP / HTTP',
        roleTr: 'Gelen mikroservis span ve metriklerini şema doğrulamasından geçirip tamponlar.',
        roleEn: 'Validates and buffers incoming microservice spans and SLO metrics.',
        metric: '< 12 ms',
        position: { x: 0, y: 90 },
      },
      {
        id: 'rollup',
        code: '02',
        label: 'ROLLUP WORKER',
        protocol: 'Node.js / Batch',
        roleTr: 'Ham olayları 1 dakikalık pencere özetlerine indirger.',
        roleEn: 'Aggregates raw telemetry into 1-minute rollup windows.',
        metric: '4.2M / day',
        position: { x: 220, y: 0 },
      },
      {
        id: 'redis',
        code: '03',
        label: 'ALERT GATE',
        protocol: 'Redis Window',
        roleTr: 'Kayan pencere ile mükerrer SLO uyarılarını bastırır.',
        roleEn: 'Deduplicates noisy SLO alerts using sliding windows.',
        metric: '-61% noise',
        position: { x: 220, y: 180 },
      },
      {
        id: 'pg',
        code: '04',
        label: 'POSTGRES RLS',
        protocol: 'SQL / RLS',
        roleTr: 'Kiracı bazlı izolasyon ve kaplayıcı bileşik indekslerle hızlı okuma sağlar.',
        roleEn: 'Enforces tenant isolation with covering composite indexes.',
        metric: 'p95 18 ms',
        position: { x: 440, y: 90 },
      },
      {
        id: 'rsc',
        code: '05',
        label: 'NEXT.JS RSC',
        protocol: 'RSC / Streaming',
        roleTr: 'Doğrudan PostgreSQL görünümlerini okuyarak dashboard üretir.',
        roleEn: 'Renders SLO dashboards directly from pre-rolled SQL views.',
        metric: '180 ms',
        position: { x: 660, y: 90 },
      },
    ],
    edges: [
      { id: 'kp-1', source: 'otel', target: 'rollup', animated: true },
      { id: 'kp-2', source: 'otel', target: 'redis', animated: true },
      { id: 'kp-3', source: 'rollup', target: 'pg' },
      { id: 'kp-4', source: 'redis', target: 'pg' },
      { id: 'kp-5', source: 'pg', target: 'rsc', animated: true },
    ],
  },
  sentinelmq: {
    nodes: [
      {
        id: 'api',
        code: '01',
        label: 'EVENT API',
        protocol: 'REST / Idemp.',
        roleTr: 'Olayları idempotency key ile doğrulayıp transaction içinde kuyruğa yazar.',
        roleEn: 'Validates events with idempotency keys and enqueues inside SQL tx.',
        metric: '< 8 ms',
        position: { x: 0, y: 90 },
      },
      {
        id: 'pgq',
        code: '02',
        label: 'SKIP LOCKED',
        protocol: 'PostgreSQL ACID',
        roleTr: 'Kısmi indeksli kuyruk tablosunda kilit çakışmasız satır dağıtır.',
        roleEn: 'Dispatches pending jobs without lock contention via partial indexes.',
        metric: '14 ms claim',
        position: { x: 220, y: 90 },
      },
      {
        id: 'signer',
        code: '03',
        label: 'HMAC SIGNER',
        protocol: 'HMAC-SHA256',
        roleTr: 'Her aboneye özel zaman damgalı imza başlığı üretir.',
        roleEn: 'Attaches timestamped HMAC-SHA256 signatures per subscriber.',
        metric: 'Zero leak',
        position: { x: 440, y: 0 },
      },
      {
        id: 'dlq',
        code: '04',
        label: 'RETRY / DLQ',
        protocol: 'Exp. Backoff',
        roleTr: 'Başarısız teslimatları üstel geri çekilme ile dener, aşanları DLQ’ya ayırır.',
        roleEn: 'Applies exponential backoff retries and isolates dead-letter payloads.',
        metric: '99.94% ok',
        position: { x: 440, y: 180 },
      },
      {
        id: 'sub',
        code: '05',
        label: 'SUBSCRIBER',
        protocol: 'HTTPS POST',
        roleTr: 'Harici hedef uç noktalara teslimat kanıtı ve gecikme telemetrisi toplar.',
        roleEn: 'Delivers signed payloads and logs receipt latency.',
        metric: '1.8M / mo',
        position: { x: 660, y: 90 },
      },
    ],
    edges: [
      { id: 'smq-1', source: 'api', target: 'pgq', animated: true },
      { id: 'smq-2', source: 'pgq', target: 'signer', animated: true },
      { id: 'smq-3', source: 'pgq', target: 'dlq' },
      { id: 'smq-4', source: 'signer', target: 'sub', animated: true },
      { id: 'smq-5', source: 'dlq', target: 'sub' },
    ],
  },
  'vela-mobile': {
    nodes: [
      {
        id: 'ui',
        code: '01',
        label: 'FLUTTER UI',
        protocol: 'Dart / Offline',
        roleTr: 'Ağ durumuna bağımlı kalmadan yalnızca yerel SQLite katmanından okur.',
        roleEn: 'Reads solely from local SQLite independent of connectivity.',
        metric: '620 ms boot',
        position: { x: 0, y: 90 },
      },
      {
        id: 'sqlite',
        code: '02',
        label: 'SQLITE TX',
        protocol: 'Local ACID',
        roleTr: 'İş emri ve mutation_outbox satırını aynı yerel işlemde saklar.',
        roleEn: 'Commits work orders and mutation_outbox rows atomically.',
        metric: '0 data loss',
        position: { x: 220, y: 0 },
      },
      {
        id: 'outbox',
        code: '03',
        label: 'OUTBOX QUEUE',
        protocol: 'UUIDv7 FIFO',
        roleTr: 'Bağlantı geldiğinde sırayla idempotent delta paketleri yollar.',
        roleEn: 'Flushes ordered idempotent delta batches upon reconnect.',
        metric: 'Batch 25',
        position: { x: 220, y: 180 },
      },
      {
        id: 'sync',
        code: '04',
        label: 'DELTA ENGINE',
        protocol: 'Cursor / Rev.',
        roleTr: 'Alan bazlı sürüm numaralarıyla sessiz üzerine yazmayı önler.',
        roleEn: 'Reconciles field-level revisions preventing silent overwrites.',
        metric: '< 0.2% conf.',
        position: { x: 440, y: 90 },
      },
      {
        id: 'web',
        code: '05',
        label: 'SHARED API',
        protocol: 'OpenAPI / REST',
        roleTr: 'React Native ve web destek ekranlarıyla aynı veri sözleşmesini paylaşır.',
        roleEn: 'Shares one OpenAPI contract with React Native companion views.',
        metric: '340+ units',
        position: { x: 660, y: 90 },
      },
    ],
    edges: [
      { id: 'vm-1', source: 'ui', target: 'sqlite', animated: true },
      { id: 'vm-2', source: 'sqlite', target: 'outbox', animated: true },
      { id: 'vm-3', source: 'outbox', target: 'sync', animated: true },
      { id: 'vm-4', source: 'sqlite', target: 'sync' },
      { id: 'vm-5', source: 'sync', target: 'web' },
    ],
  },
  aethersync: {
    nodes: [
      {
        id: 'pii',
        code: '01',
        label: 'PII SCRUBBER',
        protocol: 'Regex + Rules',
        roleTr: 'Dizinleme öncesinde günlüklerden kişisel veri ve sırları temizler.',
        roleEn: 'Scrubs secrets and PII tokens before indexing logs.',
        metric: 'Pre-index',
        position: { x: 0, y: 90 },
      },
      {
        id: 'ts',
        code: '02',
        label: 'TSVECTOR FTS',
        protocol: 'BM25 / GIN',
        roleTr: 'Hata kodları ve tam terim eşleşmelerinde yüksek keskinlik sağlar.',
        roleEn: 'Delivers exact lexical recall on error codes and stack IDs.',
        metric: '2.4k docs',
        position: { x: 220, y: 0 },
      },
      {
        id: 'vec',
        code: '03',
        label: 'PGVECTOR',
        protocol: 'HNSW Index',
        roleTr: 'Anlamsal benzerlik ile ilgili olay runbook’larını çıkarır.',
        roleEn: 'Surfaces semantically similar past incident runbooks.',
        metric: 'Single DB',
        position: { x: 220, y: 180 },
      },
      {
        id: 'rrf',
        code: '04',
        label: 'RRF FUSION',
        protocol: 'Rank Fusion',
        roleTr: 'Tam metin ve vektör skorlarını Reciprocal Rank Fusion ile birleştirir.',
        roleEn: 'Merges lexical and vector rankings via Reciprocal Rank Fusion.',
        metric: '91% R@5',
        position: { x: 440, y: 90 },
      },
      {
        id: 'cite',
        code: '05',
        label: 'CITED TRIAGE',
        protocol: 'Next.js UI',
        roleTr: 'Her öneriye doğrudan kaynak satırı ve güven etiketi iliştirir.',
        roleEn: 'Outputs grounded excerpts with direct citation anchors.',
        metric: '290 ms p95',
        position: { x: 660, y: 90 },
      },
    ],
    edges: [
      { id: 'as-1', source: 'pii', target: 'ts', animated: true },
      { id: 'as-2', source: 'pii', target: 'vec', animated: true },
      { id: 'as-3', source: 'ts', target: 'rrf' },
      { id: 'as-4', source: 'vec', target: 'rrf' },
      { id: 'as-5', source: 'rrf', target: 'cite', animated: true },
    ],
  },
  'helios-grid': {
    nodes: [
      {
        id: 'feed',
        code: '01',
        label: 'LOAD SERIES',
        protocol: 'Typed Buffer',
        roleTr: 'Saatlik üretim/tüketim dilimlerini düz Float32Array’e paketler.',
        roleEn: 'Packs hourly demand/solar samples into flat Float32Arrays.',
        metric: 'Hourly',
        position: { x: 0, y: 90 },
      },
      {
        id: 'inst',
        code: '02',
        label: 'INSTANCED MESH',
        protocol: 'WebGL Draw ×1',
        roleTr: 'Yüzlerce düğüm sütununu tek çizim çağrısında günceller.',
        roleEn: 'Updates hundreds of grid towers in a single draw call.',
        metric: '6 draws',
        position: { x: 240, y: 90 },
      },
      {
        id: 'glsl',
        code: '03',
        label: 'GLSL SHADER',
        protocol: 'Custom Shader',
        roleTr: 'Yük yoğunluğuna göre monokrom yüksekliği ve kenar sinyalini hesaplar.',
        roleEn: 'Computes elevation and edge stress directly on GPU.',
        metric: '60 FPS',
        position: { x: 480, y: 0 },
      },
      {
        id: 'a11y',
        code: '04',
        label: 'SVG FALLBACK',
        protocol: 'Accessible DOM',
        roleTr: 'WebGL olmayan veya reduced-motion cihazlara özet tablo sunar.',
        roleEn: 'Serves a readable SVG summary when WebGL is unavailable.',
        metric: '148 KB JS',
        position: { x: 480, y: 180 },
      },
    ],
    edges: [
      { id: 'hg-1', source: 'feed', target: 'inst', animated: true },
      { id: 'hg-2', source: 'inst', target: 'glsl', animated: true },
      { id: 'hg-3', source: 'feed', target: 'a11y' },
    ],
  },
  'modula-cli': {
    nodes: [
      {
        id: 'manifest',
        code: '01',
        label: 'MANIFEST',
        protocol: 'JSON / YAML',
        roleTr: 'Yeni paket ve CI gereksinimlerini bildirimsel dosyadan okur.',
        roleEn: 'Reads package scaffolding targets from a declarative manifest.',
        metric: '8 templates',
        position: { x: 0, y: 90 },
      },
      {
        id: 'zod',
        code: '02',
        label: 'ZOD SCHEMA',
        protocol: 'Runtime Parse',
        roleTr: 'Eksik veya tehlikeli yol tanımlarını diske dokunmadan reddeder.',
        roleEn: 'Rejects invalid keys or unsafe paths before disk writes.',
        metric: '72 ms boot',
        position: { x: 240, y: 90 },
      },
      {
        id: 'diff',
        code: '03',
        label: 'DRY-RUN DIFF',
        protocol: 'Stdout Patch',
        roleTr: 'Mevcut dosyalara yazmadan önce satır bazlı fark önizlemesi üretir.',
        roleEn: 'Emits deterministic line-by-line diffs before mutation.',
        metric: 'Safe write',
        position: { x: 480, y: 0 },
      },
      {
        id: 'ci',
        code: '04',
        label: 'RELEASE LOG',
        protocol: 'Tag Parser',
        roleTr: 'Paket etiketlerinden tutarlı changelog taslağı oluşturur.',
        roleEn: 'Drafts release manifests aligned with workspace tags.',
        metric: '94% cov.',
        position: { x: 480, y: 180 },
      },
    ],
    edges: [
      { id: 'mc-1', source: 'manifest', target: 'zod', animated: true },
      { id: 'mc-2', source: 'zod', target: 'diff', animated: true },
      { id: 'mc-3', source: 'zod', target: 'ci' },
    ],
  },
  'mistik-sunak': {
    nodes: [
      {
        id: 'pwa',
        code: '01',
        label: 'REACT PWA',
        protocol: 'React / Vite / SW',
        roleTr: '5 kehanet modülü, 78 kartlık Tarot destesi ve Web Push bildirimlerini tek PWA kabuğunda sunar.',
        roleEn: 'Serves 5 reading modules, a 78-card Tarot deck, and Web Push inside one installable PWA.',
        metric: '5 modules',
        position: { x: 0, y: 90 },
      },
      {
        id: 'auth',
        code: '02',
        label: 'AUTH & QUOTA',
        protocol: 'JWT / HttpOnly',
        roleTr: 'PBKDF2/scrypt oturumu, refresh token rotasyonu ve Gezgin / Mistik / Kahin kotalarını doğrular.',
        roleEn: 'Verifies PBKDF2/scrypt auth, HttpOnly refresh tokens, and Gezgin / Mistik / Kahin quotas.',
        metric: '3 tiers',
        position: { x: 220, y: 90 },
      },
      {
        id: 'gate',
        code: '03',
        label: 'VISION & PII GATE',
        protocol: 'Pre-check / redactPII',
        roleTr: 'Alakasız görsellerde kotayı iade eden anti-troll taraması ve rüya metinlerinde redactPII maskelemesi yapar.',
        roleEn: 'Runs anti-troll image pre-checks with quota refunds and strips PII from dream text via redactPII.',
        metric: '0 wasted quota',
        position: { x: 440, y: 0 },
      },
      {
        id: 'gemini',
        code: '04',
        label: 'GEMINI AI ENGINE',
        protocol: 'Gemini Multimodal',
        roleTr: 'Carl Jung arketip esinli 7 AI persona ile 18+ sembolik anlatı yanıtları üretir.',
        roleEn: 'Generates 18+ symbolic narrative readings across 7 Carl Jung archetype-inspired AI personas.',
        metric: '7 personas',
        position: { x: 440, y: 180 },
      },
      {
        id: 'store',
        code: '05',
        label: 'SUPABASE & SHOPIER',
        protocol: 'PostgreSQL RLS / HMAC',
        roleTr: 'RLS korumalı okuma kayıtları ve HMAC-SHA256 e-posta eşlemeli 30 günlük Shopier webhook işleme.',
        roleEn: 'RLS-isolated readings and 30-day Shopier webhook fulfillment via HMAC-SHA256 email hashing.',
        metric: '18+ / 30d',
        position: { x: 660, y: 90 },
      },
    ],
    edges: [
      { id: 'ms-1', source: 'pwa', target: 'auth', animated: true },
      { id: 'ms-2', source: 'auth', target: 'gate', animated: true },
      { id: 'ms-3', source: 'gate', target: 'gemini', animated: true },
      { id: 'ms-4', source: 'auth', target: 'store' },
      { id: 'ms-5', source: 'gemini', target: 'store', animated: true },
    ],
  },
};

interface LocalizedAdrSpec {
  id: string;
  code: string;
  titleTr: string;
  titleEn: string;
  contextTr: string;
  contextEn: string;
  decisionTr: string;
  decisionEn: string;
  tradeoffTr: string;
  tradeoffEn: string;
}

const PROJECT_ADRS: Record<string, LocalizedAdrSpec[]> = {
  'mistik-sunak': [
    {
      id: 'ms-adr-1',
      code: 'ADR-001',
      titleTr: 'Multimodal anti-troll ön-doğrulama ve kota koruma',
      titleEn: 'Multimodal anti-troll pre-verification & quota protection',
      contextTr: 'Kahve ve El Falı modüllerine alakasız veya şaka amaçlı görsel yüklenmesi hem API maliyetini şişiriyor hem de gerçek kullanıcı hakkını yakıyordu.',
      contextEn: 'Unrelated or prank uploads in Coffee and Palm modules inflated API spend and unfairly burned user quota.',
      decisionTr: 'Ağır yorum çağrısından önce düşük maliyetli bir Gemini görsel ön-doğrulama adımı çalıştırmak ve geçersiz konularda kotayı otomatik iade etmek.',
      decisionEn: 'Run a lightweight Gemini multimodal pre-screen before full generation and refund quota automatically on invalid subjects.',
      tradeoffTr: 'Geçerli yüklemelere küçük bir ek gecikme eklendi; ancak boşa giden token ve haksız kota tüketimi sıfırlandı.',
      tradeoffEn: 'Adds a brief pre-screen hop on valid uploads, eliminating wasted tokens and unfair quota deductions.',
    },
    {
      id: 'ms-adr-2',
      code: 'ADR-002',
      titleTr: 'Aboneliksiz 30 günlük Shopier webhook ve redactPII',
      titleEn: 'Non-recurring 30-day Shopier webhook & redactPII filter',
      contextTr: 'Otomatik yenilenen kart abonelikleri ödeme sürtünmesi ve iade karmaşası doğururken, rüya metinleri istemeden kişisel veri içerebiliyordu.',
      contextEn: 'Auto-renewing subscriptions introduced churn friction while dream journal text could inadvertently include personal identifiers.',
      decisionTr: 'Shopier webhook eşleşmesini HMAC-SHA256 e-posta hash ile 30 günlük tek seferlik paketlere bağlamak ve LLM öncesinde redactPII maskelemesi uygulamak.',
      decisionEn: 'Fulfill non-recurring 30-day tiers via HMAC-SHA256 email-matched Shopier webhooks and mask identifiers via redactPII before LLM calls.',
      tradeoffTr: 'Kullanıcıların 30 gün sonunda manuel yenileme yapması gerekir; gizlilik ve yasal şeffaflık belirgin şekilde artar.',
      tradeoffEn: 'Requires manual renewal after 30 days in exchange for simpler billing compliance and stronger privacy guarantees.',
    },
  ],
  kuzeypulse: [
    {
      id: 'kp-adr-1',
      code: 'ADR-001',
      titleTr: '1 dakikalık SQL rollup tabloları',
      titleEn: '1-minute SQL rollup tables',
      contextTr: 'Canlı dashboard sorgularının milyonlarca ham span satırını her açılışta taraması p95 gecikmeyi büyütüyordu.',
      contextEn: 'Scanning millions of raw spans on every dashboard load drove p95 latency above acceptable SLO budgets.',
      decisionTr: 'Worker katmanında 1 dakikalık özet satırları önceden hesaplayıp kaplayıcı bileşik indekslerle servis etmek.',
      decisionEn: 'Pre-aggregate 1-minute rollup windows inside a background worker and serve via covering composite indexes.',
      tradeoffTr: 'Dashboard verisinde en fazla 60 sn gecikme kabul edildi; ek rollup saklama alanı gerekti.',
      tradeoffEn: 'Accepted up to 60 seconds of ingestion lag and modest extra storage for rollup tables.',
    },
    {
      id: 'kp-adr-2',
      code: 'ADR-002',
      titleTr: 'Kiracı izolasyonunu PostgreSQL RLS katmanında zorlamak',
      titleEn: 'Enforce tenant isolation inside PostgreSQL RLS',
      contextTr: 'Yalnızca uygulama katmanındaki WHERE filtrelerine güvenmek insan hatasına açıktı.',
      contextEn: 'Relying solely on application-layer WHERE clauses left room for accidental cross-tenant leakage.',
      decisionTr: 'Tüm telemetri tablolarında Row Level Security politikalarını zorunlu kılmak.',
      decisionEn: 'Mandate Row Level Security policies on every tenant-scoped telemetry table.',
      tradeoffTr: 'Bağlantı havuzu ayarları ve yerel test senaryolarında oturum bağlamı yönetimi karmaşıklaştı.',
      tradeoffEn: 'Slightly more complex session-context setup with transaction poolers and local testing.',
    },
  ],
  sentinelmq: [
    {
      id: 'smq-adr-1',
      code: 'ADR-001',
      titleTr: 'Harici broker yerine PostgreSQL SKIP LOCKED kuyruğu',
      titleEn: 'PostgreSQL SKIP LOCKED over a separate broker',
      contextTr: 'Ayrı bir RabbitMQ/Kafka kümesi eklemek operasyon yükünü ve transaction tutarlılık riskini artırıyordu.',
      contextEn: 'Adding a standalone message broker raised operational overhead and risked dual-write inconsistencies.',
      decisionTr: 'Kısmi indeksli PostgreSQL outbox tablosu ve FOR UPDATE SKIP LOCKED tüketim modeli kullanmak.',
      decisionEn: 'Use a partially indexed PostgreSQL outbox table drained with FOR UPDATE SKIP LOCKED.',
      tradeoffTr: 'Çok yüksek saniyelik milyonlarca mesaj hacminde yatay bölümleme veya özel broker ihtiyacı doğar.',
      tradeoffEn: 'At extreme multi-million msg/sec throughput, partitioning or a dedicated broker would eventually be needed.',
    },
    {
      id: 'smq-adr-2',
      code: 'ADR-002',
      titleTr: 'Her aboneye zaman damgalı HMAC-SHA256 imza başlığı',
      titleEn: 'Timestamped HMAC-SHA256 signatures per subscriber',
      contextTr: 'Harici webhook alıcılarının payload bütünlüğünü doğrulaması ve replay saldırılarını engellemesi gerekiyordu.',
      contextEn: 'External webhook consumers needed cryptographic proof of authenticity and replay protection.',
      decisionTr: 'Ham gövde ve Unix zaman damgasını abone sırrıyla imzalayıp üstel backoff/DLQ ile teslim etmek.',
      decisionEn: 'Sign raw payload plus Unix timestamp with per-subscriber secrets alongside exponential backoff and DLQ.',
      tradeoffTr: 'Sır rotasyonu döneminde kısa süreli çift imza başlığı doğrulaması gerekti.',
      tradeoffEn: 'Requires dual-signature verification windows during subscriber secret rotation.',
    },
  ],
  'vela-mobile': [
    {
      id: 'vm-adr-1',
      code: 'ADR-001',
      titleTr: 'Yerel SQLite tek doğruluk kaynağı (offline-first)',
      titleEn: 'Local SQLite as single source of truth',
      contextTr: 'Saha ekipleri sık sık bağlantısız veya düşük bant genişlikli bölgelerde işlem yapıyordu.',
      contextEn: 'Field teams frequently operated inside dead zones with intermittent cellular coverage.',
      decisionTr: 'Arayüzün yalnızca yerel SQLite katmanını okuması ve tüm mutasyonların aynı işlemde outbox kuyruğuna yazılması.',
      decisionEn: 'Read UI state strictly from local SQLite and enqueue mutations atomically into a local outbox table.',
      tradeoffTr: 'Şema göçlerinin hem istemci hem sunucu tarafında geriye uyumlu planlanması zorunlu hale geldi.',
      tradeoffEn: 'Schema migrations must remain backward-compatible across older deployed mobile binaries.',
    },
    {
      id: 'vm-adr-2',
      code: 'ADR-002',
      titleTr: 'Alan bazlı sürüm numarasıyla çakışma çözümü',
      titleEn: 'Field-level revision conflict resolution',
      contextTr: 'Satır bazlı son yazan kazanır (LWW) stratejisi farklı alanlardaki eşzamanlı güncellemeleri sessizce eziyordu.',
      contextEn: 'Row-level last-write-wins silently clobbered concurrent updates to unrelated fields.',
      decisionTr: 'Her mutasyon paketinde alan bazlı revizyon ve UUIDv7 idempotency anahtarı taşımak.',
      decisionEn: 'Carry field-level revision counters and UUIDv7 idempotency keys on each delta batch.',
      tradeoffTr: 'Payload boyutunda küçük bir artış ve birleştirme mantığında ek birim test ihtiyacı oluştu.',
      tradeoffEn: 'Modest payload overhead and extra unit-test coverage for merge edge cases.',
    },
  ],
  aethersync: [
    {
      id: 'as-adr-1',
      code: 'ADR-001',
      titleTr: 'Ayrı vektör DB yerine pgvector + tsvector hibrit arama',
      titleEn: 'Hybrid pgvector + tsvector inside PostgreSQL',
      contextTr: 'Hata kodları için tam kelime eşleşmesi, runbook semantiği için vektör benzerliği gerekiyordu.',
      contextEn: 'Exact error codes needed lexical search while incident runbooks benefited from semantic retrieval.',
      decisionTr: 'Her iki dizini tek PostgreSQL veritabanında tutup Reciprocal Rank Fusion ile birleştirmek.',
      decisionEn: 'Keep both indexes inside one PostgreSQL instance and merge scores with Reciprocal Rank Fusion.',
      tradeoffTr: 'HNSW indeks bellek kullanımı düzenli VACUUM ve boyut ayarlaması ister.',
      tradeoffEn: 'HNSW index memory footprint requires careful sizing and periodic maintenance.',
    },
    {
      id: 'as-adr-2',
      code: 'ADR-002',
      titleTr: 'Dizinleme öncesi kural tabanlı PII temizliği',
      titleEn: 'Rule-based PII scrubbing prior to indexing',
      contextTr: 'Olay günlüklerinin doğrudan gömme (embedding) üretimine girmesi hassas token sızıntısı riski taşıyordu.',
      contextEn: 'Embedding raw incident logs risked indexing secrets or personal identifiers.',
      decisionTr: 'Vektör ve FTS yazımından önce deterministik regex ve kural filtresinden geçirmek.',
      decisionEn: 'Run a deterministic regex/rule scrubber ahead of both embedding and FTS indexing.',
      tradeoffTr: 'Bazı nadir biçimli günlük satırlarında aşırı maskeleme görülebilir.',
      tradeoffEn: 'Conservative rules can occasionally over-mask benign identifiers.',
    },
  ],
  'helios-grid': [
    {
      id: 'hg-adr-1',
      code: 'ADR-001',
      titleTr: 'Yüzlerce düğüm için tek InstancedMesh çizim çağrısı',
      titleEn: 'Single InstancedMesh draw call for grid nodes',
      contextTr: 'Her şebeke kulesini ayrı mesh olarak çizmek mobil GPU’larda ciddi draw-call darboğazı yaratıyordu.',
      contextEn: 'Rendering each grid tower as its own mesh saturated draw-call budgets on mobile GPUs.',
      decisionTr: 'Saatlik yük serilerini düz Float32Array’e paketleyip tek InstancedMesh + özel GLSL shader kullanmak.',
      decisionEn: 'Pack hourly load samples into flat Float32Arrays rendered via one InstancedMesh and custom GLSL.',
      tradeoffTr: 'Tekil düğüm raycast/pick işlemleri için örnek indeksi eşleme kodu gerekti.',
      tradeoffEn: 'Required instance-index lookup logic for per-tower hover inspection.',
    },
    {
      id: 'hg-adr-2',
      code: 'ADR-002',
      titleTr: 'WebGL dışı ve reduced-motion ortamlar için SVG özet katmanı',
      titleEn: 'Accessible SVG fallback for non-WebGL clients',
      contextTr: 'Erişilebilirlik ve düşük donanımlı cihazlarda verinin tamamen kaybolmaması kritikti.',
      contextEn: 'Telemetry needed to stay readable when WebGL is disabled or reduced-motion is preferred.',
      decisionTr: 'Aynı veri kaynağından beslenen hafif, klavyeyle gezilebilir SVG tablo/grafik fallback sağlamak.',
      decisionEn: 'Render a lightweight accessible SVG summary backed by the same dataset.',
      tradeoffTr: 'İki ayrı görselleştirme yolunun görsel tutarlılığını korumak ekstra özen gerektiriyor.',
      tradeoffEn: 'Maintains two synchronized presentation paths across updates.',
    },
  ],
  'modula-cli': [
    {
      id: 'mc-adr-1',
      code: 'ADR-001',
      titleTr: 'Diske yazmadan önce Zod doğrulama ve dry-run diff',
      titleEn: 'Zod validation and dry-run diff before disk writes',
      contextTr: 'Hatalı şablon veya yol enjeksiyonu mevcut monorepo dosyalarını bozabilirdi.',
      contextEn: 'Malformed manifests or unsafe paths could corrupt files across an existing monorepo.',
      decisionTr: 'Her üretim adımında manifesti Zod ile doğrulayıp önce satır bazlı diff önizlemesi sunmak.',
      decisionEn: 'Parse every manifest through Zod and generate deterministic line-by-line dry-run diffs first.',
      tradeoffTr: 'Büyük şablon setlerinde önizleme adımı çalıştırma süresine birkaç milisaniye ekler.',
      tradeoffEn: 'Adds a few milliseconds to cold runs in exchange for deterministic safety.',
    },
    {
      id: 'mc-adr-2',
      code: 'ADR-002',
      titleTr: 'Sıfır çalışma zamanı eklenti değerlendirmesi (no eval)',
      titleEn: 'Zero runtime script evaluation',
      contextTr: 'Kullanıcı şablonlarında dinamik JS çalıştırmak CI ortamında tedarik zinciri riski doğururdu.',
      contextEn: 'Executing arbitrary JS hooks from templates expanded supply-chain risk in CI pipelines.',
      decisionTr: 'Yalnızca bildirimsel JSON/YAML şablonları ve sabit dönüşüm kurallarını desteklemek.',
      decisionEn: 'Restrict scaffolding to declarative JSON/YAML manifests and built-in safe transforms.',
      tradeoffTr: 'Çok özel kod üreteçleri için eklenti yazmak yerine çekirdek dönüştürücü güncellenir.',
      tradeoffEn: 'Exotic custom transforms require updating the core package rather than dropping in arbitrary scripts.',
    },
  ],
};

interface LocalizedGallerySpec {
  src: string;
  captionTr: string;
  captionEn: string;
}

const PROJECT_GALLERIES: Record<string, LocalizedGallerySpec[]> = {
  'mistik-sunak': [
    {
      src: '/projects/mistik-sunak.jpg',
      captionTr: 'Mistik Sunak — Multimodal AI & astroloji mimarisi',
      captionEn: 'Mistik Sunak — Multimodal AI & astrology architecture',
    },
  ],
  kuzeypulse: [
    { src: '/projects/kuzeypulse.png', captionTr: 'KuzeyPulse — SLO telemetri genel görünümü', captionEn: 'KuzeyPulse — SLO telemetry overview' },
    { src: '/projects/sentinelmq.png', captionTr: 'İlgili olay hattı ve kuyruk mimarisi görünümü', captionEn: 'Related event pipeline & queue topology' },
    { src: '/projects/aethersync.png', captionTr: 'Olay triyajı ve hibrit indeks entegrasyonu', captionEn: 'Incident triage & hybrid retrieval view' },
  ],
  sentinelmq: [
    { src: '/projects/sentinelmq.png', captionTr: 'SentinelMQ — Webhook teslimat ve DLQ konsolu', captionEn: 'SentinelMQ — Webhook delivery & DLQ console' },
    { src: '/projects/kuzeypulse.png', captionTr: 'Teslimat gecikmesi ve SLO izleme katmanı', captionEn: 'Delivery latency & SLO monitoring layer' },
  ],
  'vela-mobile': [
    { src: '/projects/vela-mobile.png', captionTr: 'Vela Mobile — Çevrimdışı saha operasyonu arayüzü', captionEn: 'Vela Mobile — Offline field operations UI' },
    { src: '/projects/aethersync.png', captionTr: 'Delta eşitleme ve çakışma inceleme yüzeyi', captionEn: 'Delta sync & reconciliation surface' },
  ],
  aethersync: [
    { src: '/projects/aethersync.png', captionTr: 'AetherSync — Hibrit arama ve kaynaklı yanıt arayüzü', captionEn: 'AetherSync — Hybrid search & grounded triage UI' },
    { src: '/projects/kuzeypulse.png', captionTr: 'Dizinleme performansı ve sorgu telemetrisi', captionEn: 'Indexing throughput & query telemetry' },
  ],
  'helios-grid': [
    { src: '/projects/helios-grid.png', captionTr: 'Helios Grid — Instanced WebGL yük haritası', captionEn: 'Helios Grid — Instanced WebGL load map' },
    { src: '/projects/modula-cli.png', captionTr: 'Veri akışı doğrulama ve derleme çıktısı', captionEn: 'Data pipeline validation & build output' },
  ],
  'modula-cli': [
    { src: '/projects/modula-cli.png', captionTr: 'Modula CLI — Bildirimsel şablon ve diff akışı', captionEn: 'Modula CLI — Declarative manifest & diff flow' },
    { src: '/projects/sentinelmq.png', captionTr: 'Sürüm ve CI entegrasyon görünümü', captionEn: 'Release & CI integration view' },
  ],
};

export const PROJECT_PLAYGROUND_PRESETS: Record<string, PlaygroundPresetId> = {
  'mistik-sunak': 'oracle',
  kuzeypulse: 'slo',
  sentinelmq: 'queue',
  'vela-mobile': 'sync',
  aethersync: 'rag',
  'helios-grid': 'shader',
  'modula-cli': 'cli',
};

export const POST_PLAYGROUND_PRESETS: Record<string, PlaygroundPresetId> = {
  'postgresql-skip-locked-queue': 'queue',
  'offline-delta-sync-flutter': 'sync',
  'swiss-grid-design-tokens': 'motion',
  'react-19-server-boundaries': 'motion',
  'nextjs-server-actions-security': 'queue',
  'prisma-7-driver-adapter-runtime': 'queue',
};

const PROJECT_RELATED_POSTS: Record<string, string[]> = {
  'mistik-sunak': ['nextjs-server-actions-security', 'react-19-server-boundaries'],
  kuzeypulse: ['prisma-7-driver-adapter-runtime', 'react-19-server-boundaries'],
  sentinelmq: ['postgresql-skip-locked-queue', 'nextjs-server-actions-security'],
  'vela-mobile': ['offline-delta-sync-flutter', 'swiss-grid-design-tokens'],
  aethersync: ['prisma-7-driver-adapter-runtime', 'postgresql-skip-locked-queue'],
  'helios-grid': ['swiss-grid-design-tokens', 'react-19-server-boundaries'],
  'modula-cli': ['nextjs-server-actions-security', 'react-19-server-boundaries'],
};

const PROJECT_RELATED_CHANGELOGS: Record<string, string[]> = {
  'mistik-sunak': ['v1.4.0'],
  kuzeypulse: ['v1.4.0', 'v1.3.2'],
  sentinelmq: ['v1.3.1', 'v1.3.0'],
  'vela-mobile': ['v1.2.4', 'v1.2.0'],
  aethersync: ['v1.4.0', 'v1.3.0'],
  'helios-grid': ['v1.3.2', 'v1.1.0'],
  'modula-cli': ['v1.2.0', 'v1.1.0'],
};

const POST_RELATED_PROJECTS: Record<string, string[]> = {
  'postgresql-skip-locked-queue': ['sentinelmq', 'aethersync'],
  'offline-delta-sync-flutter': ['vela-mobile'],
  'nextjs-server-actions-security': ['sentinelmq', 'modula-cli'],
  'swiss-grid-design-tokens': ['helios-grid', 'vela-mobile'],
  'prisma-7-driver-adapter-runtime': ['kuzeypulse', 'aethersync'],
  'react-19-server-boundaries': ['kuzeypulse', 'modula-cli'],
};

export function getArchitectureGraph(
  slug: string
): ArchitectureGraphData | undefined {
  return Object.hasOwn(ARCHITECTURE_GRAPHS, slug)
    ? ARCHITECTURE_GRAPHS[slug]
    : undefined;
}

export function getProjectPlaygroundPreset(
  slug: string
): PlaygroundPresetId | undefined {
  return Object.hasOwn(PROJECT_PLAYGROUND_PRESETS, slug)
    ? PROJECT_PLAYGROUND_PRESETS[slug]
    : undefined;
}

export function getPostPlaygroundPreset(
  slug: string
): PlaygroundPresetId | undefined {
  return Object.hasOwn(POST_PLAYGROUND_PRESETS, slug)
    ? POST_PLAYGROUND_PRESETS[slug]
    : undefined;
}

export function getProjectAdrs(
  slug: string,
  locale: Locale
): ProjectAdr[] | undefined {
  if (!Object.hasOwn(PROJECT_ADRS, slug)) {
    return undefined;
  }
  return PROJECT_ADRS[slug].map((adr) => ({
    id: adr.id,
    code: adr.code,
    title: locale === 'tr' ? adr.titleTr : adr.titleEn,
    context: locale === 'tr' ? adr.contextTr : adr.contextEn,
    decision: locale === 'tr' ? adr.decisionTr : adr.decisionEn,
    tradeoff: locale === 'tr' ? adr.tradeoffTr : adr.tradeoffEn,
  }));
}

export function getProjectGallery(
  slug: string,
  locale: Locale
): ProjectGalleryItem[] | undefined {
  if (!Object.hasOwn(PROJECT_GALLERIES, slug)) {
    return undefined;
  }
  return PROJECT_GALLERIES[slug].map((item) => ({
    src: item.src,
    caption: locale === 'tr' ? item.captionTr : item.captionEn,
  }));
}

export function getProjectRelatedPostSlugs(slug: string): string[] | undefined {
  return Object.hasOwn(PROJECT_RELATED_POSTS, slug)
    ? PROJECT_RELATED_POSTS[slug]
    : undefined;
}

export function getProjectRelatedChangelogVersions(
  slug: string
): string[] | undefined {
  return Object.hasOwn(PROJECT_RELATED_CHANGELOGS, slug)
    ? PROJECT_RELATED_CHANGELOGS[slug]
    : undefined;
}

export function getPostRelatedProjectSlugs(slug: string): string[] | undefined {
  return Object.hasOwn(POST_RELATED_PROJECTS, slug)
    ? POST_RELATED_PROJECTS[slug]
    : undefined;
}
