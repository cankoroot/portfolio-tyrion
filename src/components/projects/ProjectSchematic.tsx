'use client';

import * as React from 'react';
import { HardwareModule } from '@/components/ui/hardware-module';
import { getDictionary } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { Locale } from '@/types/content';

interface SchematicNode {
  id: string;
  label: string;
  code: string;
  x: number;
  y: number;
  protocol: string;
  roleTr: string;
  roleEn: string;
  metric: string;
}

interface SchematicEdge {
  from: string;
  to: string;
}

interface SchematicSpec {
  nodes: SchematicNode[];
  edges: SchematicEdge[];
}

const SCHEMATICS: Record<string, SchematicSpec> = {
  kuzeypulse: {
    nodes: [
      { id: 'otel', code: '01', label: 'OTEL INGEST', x: 95, y: 120, protocol: 'OTLP / HTTP', roleTr: 'Gelen mikroservis span ve metriklerini şema doğrulamasından geçirip tamponlar.', roleEn: 'Validates and buffers incoming microservice spans and SLO metrics.', metric: '< 12 ms' },
      { id: 'rollup', code: '02', label: 'ROLLUP WORKER', x: 285, y: 65, protocol: 'Node.js / Batch', roleTr: 'Ham olayları 1 dakikalık pencere özetlerine indirger.', roleEn: 'Aggregates raw telemetry into 1-minute rollup windows.', metric: '4.2M / day' },
      { id: 'pg', code: '03', label: 'POSTGRES RLS', x: 475, y: 120, protocol: 'SQL / RLS', roleTr: 'Kiracı bazlı izolasyon ve kaplayıcı bileşik indekslerle hızlı okuma sağlar.', roleEn: 'Enforces tenant isolation with covering composite indexes.', metric: 'p95 18 ms' },
      { id: 'redis', code: '04', label: 'ALERT GATE', x: 285, y: 185, protocol: 'Redis Window', roleTr: 'Kayan pencere ile mükerrer SLO uyarılarını bastırır.', roleEn: 'Deduplicates noisy SLO alerts using sliding windows.', metric: '-61% noise' },
      { id: 'rsc', code: '05', label: 'NEXT.JS RSC', x: 660, y: 120, protocol: 'RSC / Streaming', roleTr: 'Doğrudan PostgreSQL görünümlerini okuyarak dashboard üretir.', roleEn: 'Renders SLO dashboards directly from pre-rolled SQL views.', metric: '180 ms' },
    ],
    edges: [
      { from: 'otel', to: 'rollup' },
      { from: 'otel', to: 'redis' },
      { from: 'rollup', to: 'pg' },
      { from: 'redis', to: 'pg' },
      { from: 'pg', to: 'rsc' },
    ],
  },
  sentinelmq: {
    nodes: [
      { id: 'api', code: '01', label: 'EVENT API', x: 95, y: 120, protocol: 'REST / Idemp.', roleTr: 'Olayları idempotency key ile doğrulayıp transaction içinde kuyruğa yazar.', roleEn: 'Validates events with idempotency keys and enqueues inside SQL tx.', metric: '< 8 ms' },
      { id: 'pgq', code: '02', label: 'SKIP LOCKED', x: 285, y: 120, protocol: 'PostgreSQL ACID', roleTr: 'Kısmi indeksli kuyruk tablosunda kilit çakışmasız satır dağıtır.', roleEn: 'Dispatches pending jobs without lock contention via partial indexes.', metric: '14 ms claim' },
      { id: 'signer', code: '03', label: 'HMAC SIGNER', x: 475, y: 65, protocol: 'HMAC-SHA256', roleTr: 'Her aboneye özel zaman damgalı imza başlığı üretir.', roleEn: 'Attaches timestamped HMAC-SHA256 signatures per subscriber.', metric: 'Zero leak' },
      { id: 'dlq', code: '04', label: 'RETRY / DLQ', x: 475, y: 185, protocol: 'Exp. Backoff', roleTr: 'Başarısız teslimatları üstel geri çekilme ile dener, aşanları DLQ’ya ayırır.', roleEn: 'Applies exponential backoff retries and isolates dead-letter payloads.', metric: '99.94% ok' },
      { id: 'sub', code: '05', label: 'SUBSCRIBER', x: 660, y: 120, protocol: 'HTTPS POST', roleTr: 'Harici hedef uç noktalara teslimat kanıtı ve gecikme telemetrisi toplar.', roleEn: 'Delivers signed payloads and logs receipt latency.', metric: '1.8M / mo' },
    ],
    edges: [
      { from: 'api', to: 'pgq' },
      { from: 'pgq', to: 'signer' },
      { from: 'pgq', to: 'dlq' },
      { from: 'signer', to: 'sub' },
      { from: 'dlq', to: 'sub' },
    ],
  },
  'vela-mobile': {
    nodes: [
      { id: 'ui', code: '01', label: 'FLUTTER UI', x: 95, y: 120, protocol: 'Dart / Offline', roleTr: 'Ağ durumuna bağımlı kalmadan yalnızca yerel SQLite katmanından okur.', roleEn: 'Reads solely from local SQLite independent of connectivity.', metric: '620 ms boot' },
      { id: 'sqlite', code: '02', label: 'SQLITE TX', x: 285, y: 65, protocol: 'Local ACID', roleTr: 'İş emri ve mutation_outbox satırını aynı yerel işlemde saklar.', roleEn: 'Commits work orders and mutation_outbox rows atomically.', metric: '0 data loss' },
      { id: 'outbox', code: '03', label: 'OUTBOX QUEUE', x: 285, y: 185, protocol: 'UUIDv7 FIFO', roleTr: 'Bağlantı geldiğinde sırayla idempotent delta paketleri yollar.', roleEn: 'Flushes ordered idempotent delta batches upon reconnect.', metric: 'Batch 25' },
      { id: 'sync', code: '04', label: 'DELTA ENGINE', x: 475, y: 120, protocol: 'Cursor / Rev.', roleTr: 'Alan bazlı sürüm numaralarıyla sessiz üzerine yazmayı önler.', roleEn: 'Reconciles field-level revisions preventing silent overwrites.', metric: '< 0.2% conf.' },
      { id: 'web', code: '05', label: 'SHARED API', x: 660, y: 120, protocol: 'OpenAPI / REST', roleTr: 'React Native ve web destek ekranlarıyla aynı veri sözleşmesini paylaşır.', roleEn: 'Shares one OpenAPI contract with React Native companion views.', metric: '340+ units' },
    ],
    edges: [
      { from: 'ui', to: 'sqlite' },
      { from: 'sqlite', to: 'outbox' },
      { from: 'outbox', to: 'sync' },
      { from: 'sqlite', to: 'sync' },
      { from: 'sync', to: 'web' },
    ],
  },
  aethersync: {
    nodes: [
      { id: 'pii', code: '01', label: 'PII SCRUBBER', x: 95, y: 120, protocol: 'Regex + Rules', roleTr: 'Dizinleme öncesinde günlüklerden kişisel veri ve sırları temizler.', roleEn: 'Scrubs secrets and PII tokens before indexing logs.', metric: 'Pre-index' },
      { id: 'ts', code: '02', label: 'TSVECTOR FTS', x: 285, y: 65, protocol: 'BM25 / GIN', roleTr: 'Hata kodları ve tam terim eşleşmelerinde yüksek keskinlik sağlar.', roleEn: 'Delivers exact lexical recall on error codes and stack IDs.', metric: '2.4k docs' },
      { id: 'vec', code: '03', label: 'PGVECTOR', x: 285, y: 185, protocol: 'HNSW Index', roleTr: 'Anlamsal benzerlik ile ilgili olay runbook’larını çıkarır.', roleEn: 'Surfaces semantically similar past incident runbooks.', metric: 'Single DB' },
      { id: 'rrf', code: '04', label: 'RRF FUSION', x: 475, y: 120, protocol: 'Rank Fusion', roleTr: 'Tam metin ve vektör skorlarını Reciprocal Rank Fusion ile birleştirir.', roleEn: 'Merges lexical and vector rankings via Reciprocal Rank Fusion.', metric: '91% R@5' },
      { id: 'cite', code: '05', label: 'CITED TRIAGE', x: 660, y: 120, protocol: 'Next.js UI', roleTr: 'Her öneriye doğrudan kaynak satırı ve güven etiketi iliştirir.', roleEn: 'Outputs grounded excerpts with direct citation anchors.', metric: '290 ms p95' },
    ],
    edges: [
      { from: 'pii', to: 'ts' },
      { from: 'pii', to: 'vec' },
      { from: 'ts', to: 'rrf' },
      { from: 'vec', to: 'rrf' },
      { from: 'rrf', to: 'cite' },
    ],
  },
  'helios-grid': {
    nodes: [
      { id: 'feed', code: '01', label: 'LOAD SERIES', x: 95, y: 120, protocol: 'Typed Buffer', roleTr: 'Saatlik üretim/tüketim dilimlerini düz Float32Array’e paketler.', roleEn: 'Packs hourly demand/solar samples into flat Float32Arrays.', metric: 'Hourly' },
      { id: 'inst', code: '02', label: 'INSTANCED MESH', x: 295, y: 120, protocol: 'WebGL Draw ×1', roleTr: 'Yüzlerce düğüm sütununu tek çizim çağrısında günceller.', roleEn: 'Updates hundreds of grid towers in a single draw call.', metric: '6 draws' },
      { id: 'glsl', code: '03', label: 'GLSL SHADER', x: 495, y: 65, protocol: 'Custom Shader', roleTr: 'Yük yoğunluğuna göre monokrom yüksekliği ve kenar sinyalini hesaplar.', roleEn: 'Computes elevation and edge stress directly on GPU.', metric: '60 FPS' },
      { id: 'a11y', code: '04', label: 'SVG FALLBACK', x: 495, y: 185, protocol: 'Accessible DOM', roleTr: 'WebGL olmayan veya reduced-motion cihazlara özet tablo sunar.', roleEn: 'Serves a readable SVG summary when WebGL is unavailable.', metric: '148 KB JS' },
    ],
    edges: [
      { from: 'feed', to: 'inst' },
      { from: 'inst', to: 'glsl' },
      { from: 'feed', to: 'a11y' },
    ],
  },
  'modula-cli': {
    nodes: [
      { id: 'manifest', code: '01', label: 'MANIFEST', x: 95, y: 120, protocol: 'JSON / YAML', roleTr: 'Yeni paket ve CI gereksinimlerini bildirimsel dosyadan okur.', roleEn: 'Reads package scaffolding targets from a declarative manifest.', metric: '8 templates' },
      { id: 'zod', code: '02', label: 'ZOD SCHEMA', x: 285, y: 120, protocol: 'Runtime Parse', roleTr: 'Eksik veya tehlikeli yol tanımlarını diske dokunmadan reddeder.', roleEn: 'Rejects invalid keys or unsafe paths before disk writes.', metric: '72 ms boot' },
      { id: 'diff', code: '03', label: 'DRY-RUN DIFF', x: 475, y: 65, protocol: 'Stdout Patch', roleTr: 'Mevcut dosyalara yazmadan önce satır bazlı fark önizlemesi üretir.', roleEn: 'Emits deterministic line-by-line diffs before mutation.', metric: 'Safe write' },
      { id: 'ci', code: '04', label: 'RELEASE LOG', x: 475, y: 185, protocol: 'Tag Parser', roleTr: 'Paket etiketlerinden tutarlı changelog taslağı oluşturur.', roleEn: 'Drafts release manifests aligned with workspace tags.', metric: '94% cov.' },
    ],
    edges: [
      { from: 'manifest', to: 'zod' },
      { from: 'zod', to: 'diff' },
      { from: 'zod', to: 'ci' },
    ],
  },
};

export interface ProjectSchematicProps {
  slug: string;
  locale: Locale;
}

export function ProjectSchematic({ slug, locale }: ProjectSchematicProps) {
  const spec = Object.hasOwn(SCHEMATICS, slug)
    ? SCHEMATICS[slug]
    : SCHEMATICS.kuzeypulse;
  const dict = getDictionary(locale).projects.schematic;
  const [selectedId, setSelectedId] = React.useState<string>(spec.nodes[0].id);

  const selectedNode =
    spec.nodes.find((node) => node.id === selectedId) ?? spec.nodes[0];
  const nodeById = React.useMemo(() => {
    const map = new Map<string, SchematicNode>();
    for (const node of spec.nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [spec.nodes]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <p className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
          {`04 // ${dict.title}`}
        </p>
        <p className="font-mono text-[11px] text-[#8a8984]">{dict.hint}</p>
      </div>

      <div className="blueprint-grid overflow-hidden rounded-[2px] border border-[#f0ede6]/14 bg-[#0e1013]">
        <svg
          viewBox="0 0 760 250"
          className="h-auto w-full select-none"
          role="group"
          aria-label={dict.title}
        >
          {/* Edges */}
          {spec.edges.map((edge) => {
            const from = nodeById.get(edge.from);
            const to = nodeById.get(edge.to);
            if (!from || !to) return null;
            const activeEdge = edge.from === selectedId || edge.to === selectedId;
            return (
              <g key={`${edge.from}-${edge.to}`}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={activeEdge ? '#ff4d00' : '#f0ede6'}
                  strokeOpacity={activeEdge ? 0.85 : 0.2}
                  strokeWidth={activeEdge ? 1.5 : 1}
                  strokeDasharray={activeEdge ? '6 5' : undefined}
                />
              </g>
            );
          })}

          {/* Interactive nodes */}
          {spec.nodes.map((node) => {
            const isSelected = node.id === selectedId;
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`${node.code} ${node.label}`}
                onClick={() => setSelectedId(node.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    setSelectedId(node.id);
                  }
                }}
                className="cursor-pointer outline-none"
              >
                <rect
                  x={node.x - 68}
                  y={node.y - 26}
                  width={136}
                  height={52}
                  rx={2}
                  fill={isSelected ? '#181a1f' : '#121316'}
                  stroke={isSelected ? '#ff4d00' : 'rgba(240,237,230,0.24)'}
                  strokeWidth={isSelected ? 1.5 : 1}
                />
                <rect
                  x={node.x - 68}
                  y={node.y - 26}
                  width={4}
                  height={52}
                  fill={isSelected ? '#ff4d00' : 'rgba(240,237,230,0.16)'}
                />
                <text
                  x={node.x - 54}
                  y={node.y - 7}
                  fill={isSelected ? '#ff4d00' : '#8a8984'}
                  fontSize={9}
                  fontFamily="var(--font-mono)"
                  letterSpacing="0.14em"
                >
                  {`${node.code} //`}
                </text>
                <text
                  x={node.x - 54}
                  y={node.y + 11}
                  fill="#f0ede6"
                  fontSize={10.5}
                  fontWeight={600}
                  fontFamily="var(--font-mono)"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <HardwareModule tone="chassis" className="grid gap-5 p-5 sm:grid-cols-12">
        <div className="sm:col-span-3">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
            {dict.protocol}
          </p>
          <p className={cn('mt-1 font-mono text-sm font-medium text-[#ff4d00]')}>
            {selectedNode.protocol}
          </p>
        </div>
        <div className="sm:col-span-6">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
            {selectedNode.code} {`// ${selectedNode.label} — ${dict.role}`}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#f0ede6]/90">
            {locale === 'tr' ? selectedNode.roleTr : selectedNode.roleEn}
          </p>
        </div>
        <div className="sm:col-span-3 sm:text-right">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
            {dict.metric}
          </p>
          <p className="mt-1 font-mono text-sm font-semibold text-[#f0ede6]">
            {selectedNode.metric}
          </p>
        </div>
      </HardwareModule>
    </div>
  );
}
