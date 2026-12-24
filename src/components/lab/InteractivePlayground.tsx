'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { getDictionary } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { Locale, PlaygroundPresetId } from '@/types/content';

type RagQueryKey = 'econnreset' | 'rls' | 'oom';
type CliTemplateKey = 'next-app' | 'node-service' | 'flutter-pkg';
type OracleModuleKey = 'tarot' | 'coffee' | 'palm' | 'dream' | 'astrology';
type OracleTierKey = 'free' | 'plus' | 'pro';

const ORACLE_TIER_ORDER: Record<OracleTierKey, number> = {
  free: 0,
  plus: 1,
  pro: 2,
};

const ORACLE_MODULES: Array<{
  key: OracleModuleKey;
  labelTr: string;
  labelEn: string;
}> = [
  { key: 'tarot', labelTr: 'Tarot', labelEn: 'Tarot' },
  { key: 'coffee', labelTr: 'Kahve', labelEn: 'Coffee' },
  { key: 'palm', labelTr: 'El Falı', labelEn: 'Palm' },
  { key: 'dream', labelTr: 'Rüya', labelEn: 'Dream' },
  { key: 'astrology', labelTr: 'Astroloji', labelEn: 'Astrology' },
];

const ORACLE_TIERS: Array<{ key: OracleTierKey; label: string }> = [
  { key: 'free', label: 'Gezgin' },
  { key: 'plus', label: 'Mistik' },
  { key: 'pro', label: 'Kahin' },
];

const ORACLE_PERSONAS: Array<{ key: OracleTierKey; label: string }> = [
  { key: 'free', label: 'Free · 3' },
  { key: 'plus', label: 'Plus · 2' },
  { key: 'pro', label: 'Pro · Carl Jung' },
];

const ORACLE_QUOTAS: Record<
  OracleTierKey,
  Record<OracleModuleKey, { tr: string; en: string }>
> = {
  free: {
    tarot: { tr: '2 / gün', en: '2 / day' },
    coffee: { tr: '2 / gün', en: '2 / day' },
    palm: { tr: '2 / hafta', en: '2 / wk' },
    dream: { tr: '2 / hafta', en: '2 / wk' },
    astrology: { tr: 'Haftalık', en: 'Weekly' },
  },
  plus: {
    tarot: { tr: '10 / gün', en: '10 / day' },
    coffee: { tr: '10 / gün', en: '10 / day' },
    palm: { tr: '10 / hafta', en: '10 / wk' },
    dream: { tr: '15 / hafta', en: '15 / wk' },
    astrology: { tr: '1 Partner', en: '1 Partner' },
  },
  pro: {
    tarot: { tr: 'Sınırsız', en: 'Unlimited' },
    coffee: { tr: 'Sınırsız', en: 'Unlimited' },
    palm: { tr: 'Sınırsız', en: 'Unlimited' },
    dream: { tr: 'Sınırsız', en: 'Unlimited' },
    astrology: { tr: '3 Partner', en: '3 Partners' },
  },
};

interface RagDoc {
  id: string;
  title: string;
  bm25Rank: number;
  vecRank: number;
  cosine: number;
}

const RAG_QUERIES: Array<{ key: RagQueryKey; label: string }> = [
  { key: 'econnreset', label: 'ECONNRESET pooler' },
  { key: 'rls', label: 'RLS tenant policy' },
  { key: 'oom', label: 'OOMKill worker' },
];

const RAG_CORPUS: Record<RagQueryKey, RagDoc[]> = {
  econnreset: [
    {
      id: 'RB-104',
      title: 'Supavisor idle timeout & TCP keepalive tuning',
      bm25Rank: 1,
      vecRank: 2,
      cosine: 0.91,
    },
    {
      id: 'RB-218',
      title: 'Recovering pg.Pool clients after SSL reset',
      bm25Rank: 3,
      vecRank: 1,
      cosine: 0.93,
    },
    {
      id: 'RB-087',
      title: 'Prepared statement errors in transaction pool mode',
      bm25Rank: 2,
      vecRank: 4,
      cosine: 0.84,
    },
    {
      id: 'RB-311',
      title: 'Connection budget sizing for serverless workers',
      bm25Rank: 5,
      vecRank: 3,
      cosine: 0.86,
    },
    {
      id: 'RB-402',
      title: 'Exponential retry jitter for transient SQL errors',
      bm25Rank: 4,
      vecRank: 5,
      cosine: 0.78,
    },
  ],
  rls: [
    {
      id: 'RB-112',
      title: 'Tenant isolation policies with indexed org_id',
      bm25Rank: 1,
      vecRank: 1,
      cosine: 0.95,
    },
    {
      id: 'RB-165',
      title: 'Avoiding auth.role() pitfalls in PostgREST policies',
      bm25Rank: 2,
      vecRank: 3,
      cosine: 0.88,
    },
    {
      id: 'RB-229',
      title: 'Fail-closed DENY ALL defaults on PII tables',
      bm25Rank: 4,
      vecRank: 2,
      cosine: 0.89,
    },
    {
      id: 'RB-304',
      title: 'Auditing service_role bypass paths safely',
      bm25Rank: 3,
      vecRank: 5,
      cosine: 0.8,
    },
    {
      id: 'RB-391',
      title: 'Query planner regressions on RLS subqueries',
      bm25Rank: 5,
      vecRank: 4,
      cosine: 0.83,
    },
  ],
  oom: [
    {
      id: 'RB-141',
      title: 'Node.js heap cap & container cgroup limits',
      bm25Rank: 1,
      vecRank: 2,
      cosine: 0.92,
    },
    {
      id: 'RB-203',
      title: 'Streaming batch ETL without buffering full arrays',
      bm25Rank: 4,
      vecRank: 1,
      cosine: 0.94,
    },
    {
      id: 'RB-256',
      title: 'Diagnosing retained closures in background queues',
      bm25Rank: 2,
      vecRank: 3,
      cosine: 0.87,
    },
    {
      id: 'RB-319',
      title: 'Graceful SIGTERM drain before pod eviction',
      bm25Rank: 3,
      vecRank: 5,
      cosine: 0.79,
    },
    {
      id: 'RB-415',
      title: 'Profiling worker RSS spikes under burst load',
      bm25Rank: 5,
      vecRank: 4,
      cosine: 0.82,
    },
  ],
};

const CLI_TEMPLATES: Array<{ key: CliTemplateKey; label: string }> = [
  { key: 'next-app', label: 'next-app' },
  { key: 'node-service', label: 'node-service' },
  { key: 'flutter-pkg', label: 'flutter-pkg' },
];

interface DiffEntry {
  op: 'create' | 'update' | 'skip';
  path: string;
}

function buildCliDiff(
  template: CliTemplateKey,
  strictTs: boolean,
  ciWorkflow: boolean
): DiffEntry[] {
  const base: Record<CliTemplateKey, DiffEntry[]> = {
    'next-app': [
      { op: 'create', path: 'src/app/layout.tsx' },
      { op: 'create', path: 'src/app/page.tsx' },
      { op: 'create', path: 'src/lib/env.ts' },
      { op: 'update', path: 'package.json' },
      { op: 'skip', path: 'README.md (exists)' },
    ],
    'node-service': [
      { op: 'create', path: 'src/server.ts' },
      { op: 'create', path: 'src/routes/health.ts' },
      { op: 'create', path: 'src/config/schema.ts' },
      { op: 'update', path: 'Dockerfile' },
      { op: 'skip', path: '.env.example (exists)' },
    ],
    'flutter-pkg': [
      { op: 'create', path: 'lib/src/client.dart' },
      { op: 'create', path: 'lib/src/sync_queue.dart' },
      { op: 'create', path: 'test/sync_queue_test.dart' },
      { op: 'update', path: 'pubspec.yaml' },
      { op: 'skip', path: 'LICENSE (exists)' },
    ],
  };

  const entries = [...base[template]];
  if (strictTs) {
    entries.push({
      op: 'update',
      path:
        template === 'flutter-pkg'
          ? 'analysis_options.yaml (strict-casts)'
          : 'tsconfig.json (strict: true)',
    });
  } else {
    entries.push({
      op: 'skip',
      path:
        template === 'flutter-pkg'
          ? 'analysis_options.yaml (default)'
          : 'tsconfig.json (baseline)',
    });
  }

  if (ciWorkflow) {
    entries.push({
      op: 'create',
      path: '.github/workflows/ci.yml',
    });
  }

  return entries;
}

function buildSpringCurvePath(stiffness: number, damping: number): string {
  const width = 320;
  const height = 110;
  const steps = 64;
  const w0 = Math.sqrt(Math.max(10, stiffness));
  const zeta = damping / (2 * w0);
  const pts: string[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const t = (i / steps) * 1.4;
    let y = 1;
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(Math.max(0.0001, 1 - zeta * zeta));
      y =
        1 -
        Math.exp(-zeta * w0 * t) *
          (Math.cos(wd * t) +
            (zeta / Math.sqrt(Math.max(0.0001, 1 - zeta * zeta))) *
              Math.sin(wd * t));
    } else if (Math.abs(zeta - 1) < 0.001) {
      y = 1 - Math.exp(-w0 * t) * (1 + w0 * t);
    } else {
      const sq = Math.sqrt(Math.max(0.0001, zeta * zeta - 1));
      const r1 = -w0 * (zeta - sq);
      const r2 = -w0 * (zeta + sq);
      y = 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
    }
    const px = (i / steps) * width;
    const py = height - Math.max(-0.2, Math.min(1.45, y)) * 68 - 16;
    pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)},${py.toFixed(1)}`);
  }
  return pts.join(' ');
}

function buildWavePath(
  amplitude: number,
  frequency: number,
  phaseOffset: number
): string {
  const width = 360;
  const midY = 62;
  const steps = 80;
  const ampPx = amplitude * 0.36;
  const pts: string[] = [];

  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const x = u * width;
    const env = Math.sin(u * Math.PI);
    const y =
      midY + Math.sin(u * Math.PI * 2 * frequency + phaseOffset) * ampPx * env;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export interface InteractivePlaygroundProps {
  locale: Locale;
  initialPreset?: PlaygroundPresetId;
  projectTitle?: string;
  locked?: boolean;
}

const VALID_PRESET_IDS = new Set<PlaygroundPresetId>([
  'motion',
  'queue',
  'sync',
  'shader',
  'slo',
  'rag',
  'cli',
  'oracle',
]);

function normalizePreset(
  value: PlaygroundPresetId | null | undefined
): PlaygroundPresetId {
  return value && VALID_PRESET_IDS.has(value) ? value : 'motion';
}

export function InteractivePlayground({
  locale,
  initialPreset = 'motion',
  projectTitle,
  locked = false,
}: InteractivePlaygroundProps) {
  const dict = getDictionary(locale).lab.playground;
  const safeInitialPreset = normalizePreset(initialPreset);
  const [preset, setPreset] =
    React.useState<PlaygroundPresetId>(safeInitialPreset);
  const [prevInitialPreset, setPrevInitialPreset] =
    React.useState<PlaygroundPresetId>(safeInitialPreset);

  if (prevInitialPreset !== safeInitialPreset) {
    setPrevInitialPreset(safeInitialPreset);
    setPreset(safeInitialPreset);
  }

  // Motion state
  const [stiffness, setStiffness] = React.useState(260);
  const [damping, setDamping] = React.useState(22);
  const [delayMs, setDelayMs] = React.useState(80);
  const [accentOrange, setAccentOrange] = React.useState(true);
  const [replayCount, setReplayCount] = React.useState(0);

  // Queue state
  const [workers, setWorkers] = React.useState(4);
  const [backoffMs, setBackoffMs] = React.useState(200);
  const [failureRate, setFailureRate] = React.useState(8);

  // Sync state
  const [latencyMs, setLatencyMs] = React.useState(240);
  const [batchSize, setBatchSize] = React.useState(25);
  const [conflictRate, setConflictRate] = React.useState(4);

  // Shader state
  const [amplitude, setAmplitude] = React.useState(68);
  const [frequency, setFrequency] = React.useState(4);
  const [rgbOffset, setRgbOffset] = React.useState(5);

  // SLO state (KuzeyPulse)
  const [targetSlo, setTargetSlo] = React.useState(99.9);
  const [errorRatePct, setErrorRatePct] = React.useState(0.14);
  const [dedupWindowMin, setDedupWindowMin] = React.useState(10);
  const [rollupSec, setRollupSec] = React.useState(60);

  // RAG state (AetherSync)
  const [ragQuery, setRagQuery] = React.useState<RagQueryKey>('econnreset');
  const [vectorWeight, setVectorWeight] = React.useState(60);
  const [rrfK, setRrfK] = React.useState(60);
  const [topK, setTopK] = React.useState(4);

  // CLI state (Modula CLI)
  const [cliTemplate, setCliTemplate] = React.useState<CliTemplateKey>('next-app');
  const [strictTs, setStrictTs] = React.useState(true);
  const [ciWorkflow, setCiWorkflow] = React.useState(true);
  const [dryRunMode, setDryRunMode] = React.useState(true);

  // Oracle state (Mistik Sunak)
  const [oracleModule, setOracleModule] = React.useState<OracleModuleKey>('coffee');
  const [oracleTier, setOracleTier] = React.useState<OracleTierKey>('plus');
  const [oraclePersona, setOraclePersona] = React.useState<OracleTierKey>('plus');
  const [oracleValidImage, setOracleValidImage] = React.useState(true);
  const [oracleRedactPii, setOracleRedactPii] = React.useState(true);

  const springPath = React.useMemo(
    () => buildSpringCurvePath(stiffness, damping),
    [stiffness, damping]
  );

  const queueStats = React.useMemo(() => {
    const rawThroughput = workers * 280;
    const retryOverhead = 1 + (failureRate / 100) * (backoffMs / 350);
    const effectiveThroughput = Math.round(rawThroughput / Math.max(0.1, retryOverhead));
    const dlqEstimate = Math.max(0, Math.round(failureRate * 0.4));
    const claimMs = Math.max(4, Math.round(8 + workers * 1.4));
    const successPct = Math.max(85, Math.min(99.99, 100 - dlqEstimate * 0.12));
    return { effectiveThroughput, dlqEstimate, claimMs, successPct };
  }, [workers, backoffMs, failureRate]);

  const syncStats = React.useMemo(() => {
    const sampleMutations = 100;
    const roundTrips = Math.ceil(sampleMutations / Math.max(1, batchSize));
    const totalSyncMs = Math.round(roundTrips * latencyMs * (1 + conflictRate / 220));
    const autoMerged = Math.round(sampleMutations * (conflictRate / 100) * 0.85);
    const manualReview = Math.max(
      0,
      Math.round(sampleMutations * (conflictRate / 100)) - autoMerged
    );
    return { roundTrips, totalSyncMs, autoMerged, manualReview };
  }, [latencyMs, batchSize, conflictRate]);

  const sloStats = React.useMemo(() => {
    const budgetMin = (43200 * (100 - targetSlo)) / 100;
    const allowedErr = Math.max(0.01, 100 - targetSlo);
    const burnRate = errorRatePct / allowedErr;
    const remainingMin = Math.max(
      0,
      Math.round(budgetMin * (1 - Math.min(1, burnRate * 0.72)))
    );
    const p95ReadMs = Math.max(45, Math.round(68 + (300 - rollupSec) * 0.72));
    const dedupSavedPct = Math.min(82, Math.round(18 + dedupWindowMin * 2.1));

    const slices = Array.from({ length: 12 }, (_, idx) => {
      const wave = 0.65 + ((idx * 37 + Math.round(errorRatePct * 100)) % 10) * 0.08;
      const sliceLoad = burnRate * wave;
      const heightPct = Math.max(18, Math.min(100, Math.round(sliceLoad * 52)));
      const breached = sliceLoad > 1.0;
      return { idx, heightPct, breached };
    });

    return {
      budgetMin: Math.round(budgetMin),
      burnRate,
      remainingMin,
      p95ReadMs,
      dedupSavedPct,
      slices,
    };
  }, [targetSlo, errorRatePct, dedupWindowMin, rollupSec]);

  const ragStats = React.useMemo(() => {
    const w = Math.max(0, Math.min(1, vectorWeight / 100));
    const k = Math.max(1, rrfK);
    const docs = RAG_CORPUS[ragQuery];
    const scored = docs
      .map((doc) => {
        const rrf = w / (k + doc.vecRank) + (1 - w) / (k + doc.bm25Rank);
        return { ...doc, rrf };
      })
      .sort((a, b) => b.rrf - a.rrf);

    const visible = scored.slice(0, Math.max(1, Math.min(5, topK)));
    const recallAt5 = Math.min(99, Math.round(84 + (w > 0.25 && w < 0.85 ? 11 : 5) + (topK - 2) * 1.1));
    const retrievalP95Ms = Math.round(165 + topK * 22 + k * 0.35 + w * 40);
    return { visible, recallAt5, retrievalP95Ms };
  }, [ragQuery, vectorWeight, rrfK, topK]);

  const cliStats = React.useMemo(() => {
    const diff = buildCliDiff(cliTemplate, strictTs, ciWorkflow);
    const fileCount = diff.filter((d) => d.op !== 'skip').length;
    const startupMs = 14 + (ciWorkflow ? 4 : 0) + (strictTs ? 2 : 0);
    return { diff, fileCount, startupMs };
  }, [cliTemplate, strictTs, ciWorkflow]);

  const oracleStats = React.useMemo(() => {
    const quotaLabel = ORACLE_QUOTAS[oracleTier][oracleModule][locale];
    const personaAllowed =
      ORACLE_TIER_ORDER[oracleTier] >= ORACLE_TIER_ORDER[oraclePersona];
    const isVisionModule = oracleModule === 'coffee' || oracleModule === 'palm';
    const isDreamModule = oracleModule === 'dream';
    const visionBlocked = isVisionModule && !oracleValidImage;

    const visionPiiLabel = isVisionModule
      ? visionBlocked
        ? 'BLOCKED · QUOTA REFUNDED'
        : 'SUBJECT VALID'
      : isDreamModule
        ? oracleRedactPii
          ? '2 PII MASKED'
          : 'RAW FILTER OFF'
        : 'TEXT / CHART OK';

    const pipelineStatus = visionBlocked
      ? 'BLOCKED'
      : !personaAllowed
        ? 'LOCKED'
        : 'PASS';

    const steps: Array<{ code: string; label: string; state: 'PASS' | 'BLOCKED' | 'LOCKED' | 'SKIP' }> = [
      { code: '01', label: 'AUTH', state: 'PASS' },
      {
        code: '02',
        label: 'QUOTA',
        state: !personaAllowed ? 'LOCKED' : 'PASS',
      },
      {
        code: '03',
        label: 'GATE',
        state: !personaAllowed ? 'SKIP' : visionBlocked ? 'BLOCKED' : 'PASS',
      },
      {
        code: '04',
        label: 'GEMINI',
        state: pipelineStatus === 'PASS' ? 'PASS' : 'SKIP',
      },
      {
        code: '05',
        label: 'RLS SAVE',
        state: pipelineStatus === 'PASS' ? 'PASS' : 'SKIP',
      },
    ];

    return {
      quotaLabel,
      personaAllowed,
      isVisionModule,
      isDreamModule,
      visionBlocked,
      visionPiiLabel,
      pipelineStatus,
      steps,
    };
  }, [oracleModule, oracleTier, oraclePersona, oracleValidImage, oracleRedactPii, locale]);

  const configSummary = React.useMemo(() => {
    if (preset === 'motion') {
      return JSON.stringify(
        {
          preset: 'motion',
          transition: {
            type: 'spring',
            stiffness,
            damping,
            delay: Number((delayMs / 1000).toFixed(2)),
          },
          accent: accentOrange ? '#ff4d00' : '#f0ede6',
        },
        null,
        2
      );
    }
    if (preset === 'queue') {
      return JSON.stringify(
        {
          preset: 'postgresql-skip-locked',
          workers,
          backoffMs,
          failureRatePct: failureRate,
          estimated: queueStats,
        },
        null,
        2
      );
    }
    if (preset === 'sync') {
      return JSON.stringify(
        {
          preset: 'offline-delta-sync',
          latencyMs,
          batchSize,
          conflictRatePct: conflictRate,
          estimated: syncStats,
        },
        null,
        2
      );
    }
    if (preset === 'slo') {
      return JSON.stringify(
        {
          preset: 'slo-error-budget',
          targetSloPct: targetSlo,
          errorRatePct,
          dedupWindowMin,
          rollupSec,
          estimated: {
            budgetLeftMin: sloStats.remainingMin,
            burnRate: Number(sloStats.burnRate.toFixed(2)),
            p95ReadMs: sloStats.p95ReadMs,
            dedupSavedPct: sloStats.dedupSavedPct,
          },
        },
        null,
        2
      );
    }
    if (preset === 'rag') {
      return JSON.stringify(
        {
          preset: 'hybrid-rrf-search',
          query: ragQuery,
          vectorWeightPct: vectorWeight,
          lexicalWeightPct: 100 - vectorWeight,
          rrfK,
          topK,
          topDocs: ragStats.visible.map((d) => d.id),
        },
        null,
        2
      );
    }
    if (preset === 'cli') {
      return JSON.stringify(
        {
          schema: 'zod/v4/modula-manifest',
          valid: true,
          template: cliTemplate,
          flags: {
            strictTs,
            ciWorkflow,
            dryRun: dryRunMode,
          },
          affectedFiles: cliStats.fileCount,
        },
        null,
        2
      );
    }
    if (preset === 'oracle') {
      return JSON.stringify(
        {
          preset: 'mistik-sunak-oracle-gate',
          simulated: true,
          module: oracleModule,
          tier: oracleTier,
          personaTier: oraclePersona,
          quota: oracleStats.quotaLabel,
          antiTrollValidImage: oracleStats.isVisionModule
            ? oracleValidImage
            : 'n/a',
          redactPiiEnabled: oracleStats.isDreamModule ? oracleRedactPii : 'n/a',
          pipeline: oracleStats.pipelineStatus,
        },
        null,
        2
      );
    }
    return JSON.stringify(
      {
        preset: 'glsl-wave',
        uniforms: {
          uAmplitude: Number((amplitude / 100).toFixed(2)),
          uFrequency: frequency,
          uChromaOffsetPx: rgbOffset,
        },
      },
      null,
      2
    );
  }, [
    preset,
    stiffness,
    damping,
    delayMs,
    accentOrange,
    workers,
    backoffMs,
    failureRate,
    queueStats,
    latencyMs,
    batchSize,
    conflictRate,
    syncStats,
    targetSlo,
    errorRatePct,
    dedupWindowMin,
    rollupSec,
    sloStats,
    ragQuery,
    vectorWeight,
    rrfK,
    topK,
    ragStats,
    cliTemplate,
    strictTs,
    ciWorkflow,
    dryRunMode,
    cliStats,
    oracleModule,
    oracleTier,
    oraclePersona,
    oracleValidImage,
    oracleRedactPii,
    oracleStats,
    amplitude,
    frequency,
    rgbOffset,
  ]);

  const resetActive = () => {
    if (preset === 'motion') {
      setStiffness(260);
      setDamping(22);
      setDelayMs(80);
      setAccentOrange(true);
      setReplayCount((n) => n + 1);
    } else if (preset === 'queue') {
      setWorkers(4);
      setBackoffMs(200);
      setFailureRate(8);
    } else if (preset === 'sync') {
      setLatencyMs(240);
      setBatchSize(25);
      setConflictRate(4);
    } else if (preset === 'slo') {
      setTargetSlo(99.9);
      setErrorRatePct(0.14);
      setDedupWindowMin(10);
      setRollupSec(60);
    } else if (preset === 'rag') {
      setRagQuery('econnreset');
      setVectorWeight(60);
      setRrfK(60);
      setTopK(4);
    } else if (preset === 'cli') {
      setCliTemplate('next-app');
      setStrictTs(true);
      setCiWorkflow(true);
      setDryRunMode(true);
    } else if (preset === 'oracle') {
      setOracleModule('coffee');
      setOracleTier('plus');
      setOraclePersona('plus');
      setOracleValidImage(true);
      setOracleRedactPii(true);
    } else {
      setAmplitude(68);
      setFrequency(4);
      setRgbOffset(5);
    }
  };

  const presetTabs: PlaygroundPresetId[] = [
    'oracle',
    'slo',
    'queue',
    'sync',
    'rag',
    'shader',
    'cli',
    'motion',
  ];

  const eyebrow = projectTitle
    ? `${projectTitle.toUpperCase()} // ${dict.eyebrow}`
    : dict.eyebrow;

  return (
    <HardwareModule tone="chassis" className="p-5 sm:p-6">
      <div className="flex flex-col gap-4 border-b border-[#f0ede6]/12 pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] tracking-[0.18em] text-[#ff4d00] uppercase">
            {eyebrow}
          </p>
          <h3 className="font-display mt-1 text-lg font-semibold text-[#f0ede6]">
            {dict.presetTitles[preset]}
          </h3>
          <p className="mt-1 text-xs text-[#8a8984]">
            {dict.presetSubtitles[preset]}
          </p>
        </div>

        {locked ? (
          <span className="inline-flex shrink-0 self-start rounded-[2px] border border-[#ff4d00]/55 bg-[#ff4d00]/10 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-[#ff4d00] uppercase lg:self-auto">
            {dict.presets[preset]}
          </span>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5" role="tablist">
            {presetTabs.map((tab) => {
              const active = preset === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPreset(tab)}
                  className={cn(
                    'rounded-[2px] border px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.12em] uppercase transition-colors',
                    active
                      ? 'border-[#ff4d00] bg-[#ff4d00] text-[#0a0b0c]'
                      : 'border-[#f0ede6]/16 bg-[#0a0b0c] text-[#8a8984] hover:text-[#f0ede6]'
                  )}
                >
                  {dict.presets[tab]}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {preset === 'motion' ? (
            <>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>STIFFNESS</span>
                  <span className="text-[#f0ede6]">{stiffness}</span>
                </span>
                <input
                  type="range"
                  min={80}
                  max={500}
                  step={10}
                  value={stiffness}
                  onChange={(e) => setStiffness(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>DAMPING</span>
                  <span className="text-[#f0ede6]">{damping}</span>
                </span>
                <input
                  type="range"
                  min={8}
                  max={48}
                  value={damping}
                  onChange={(e) => setDamping(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>DELAY (MS)</span>
                  <span className="text-[#f0ede6]">{`${delayMs} ms`}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={400}
                  step={20}
                  value={delayMs}
                  onChange={(e) => setDelayMs(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  onClick={() => setReplayCount((n) => n + 1)}
                >
                  <Play className="h-3 w-3" />
                  <span>{dict.replay}</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setAccentOrange((v) => !v)}
                >
                  {accentOrange ? 'SIGNAL #ff4d00' : 'BONE #f0ede6'}
                </Button>
              </div>
            </>
          ) : null}

          {preset === 'queue' ? (
            <>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>WORKERS</span>
                  <span className="text-[#f0ede6]">{workers}</span>
                </span>
                <input
                  type="range"
                  min={1}
                  max={8}
                  value={workers}
                  onChange={(e) => setWorkers(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>BACKOFF (MS)</span>
                  <span className="text-[#f0ede6]">{`${backoffMs} ms`}</span>
                </span>
                <input
                  type="range"
                  min={50}
                  max={800}
                  step={25}
                  value={backoffMs}
                  onChange={(e) => setBackoffMs(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>FAILURE RATE (%)</span>
                  <span className="text-[#f0ede6]">{`${failureRate}%`}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={failureRate}
                  onChange={(e) => setFailureRate(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
            </>
          ) : null}

          {preset === 'sync' ? (
            <>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>NETWORK LATENCY (MS)</span>
                  <span className="text-[#f0ede6]">{`${latencyMs} ms`}</span>
                </span>
                <input
                  type="range"
                  min={40}
                  max={1200}
                  step={20}
                  value={latencyMs}
                  onChange={(e) => setLatencyMs(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>BATCH SIZE</span>
                  <span className="text-[#f0ede6]">{batchSize}</span>
                </span>
                <input
                  type="range"
                  min={5}
                  max={50}
                  step={5}
                  value={batchSize}
                  onChange={(e) => setBatchSize(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>CONFLICT RATE (%)</span>
                  <span className="text-[#f0ede6]">{`${conflictRate}%`}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={25}
                  value={conflictRate}
                  onChange={(e) => setConflictRate(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
            </>
          ) : null}

          {preset === 'shader' ? (
            <>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>AMPLITUDE</span>
                  <span className="text-[#f0ede6]">{amplitude}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={amplitude}
                  onChange={(e) => setAmplitude(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>FREQUENCY</span>
                  <span className="text-[#f0ede6]">{frequency}</span>
                </span>
                <input
                  type="range"
                  min={1}
                  max={12}
                  value={frequency}
                  onChange={(e) => setFrequency(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>RGB OFFSET (PX)</span>
                  <span className="text-[#f0ede6]">{`${rgbOffset} px`}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={12}
                  value={rgbOffset}
                  onChange={(e) => setRgbOffset(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
            </>
          ) : null}

          {preset === 'slo' ? (
            <>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>TARGET SLO (%)</span>
                  <span className="text-[#f0ede6]">{`${targetSlo.toFixed(2)}%`}</span>
                </span>
                <input
                  type="range"
                  min={99.0}
                  max={99.95}
                  step={0.05}
                  value={targetSlo}
                  onChange={(e) => setTargetSlo(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>ERROR RATE (%)</span>
                  <span className="text-[#f0ede6]">{`${errorRatePct.toFixed(2)}%`}</span>
                </span>
                <input
                  type="range"
                  min={0.02}
                  max={1.5}
                  step={0.02}
                  value={errorRatePct}
                  onChange={(e) => setErrorRatePct(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>DEDUP WINDOW (MIN)</span>
                  <span className="text-[#f0ede6]">{`${dedupWindowMin} m`}</span>
                </span>
                <input
                  type="range"
                  min={1}
                  max={30}
                  step={1}
                  value={dedupWindowMin}
                  onChange={(e) => setDedupWindowMin(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>ROLLUP INTERVAL (S)</span>
                  <span className="text-[#f0ede6]">{`${rollupSec} s`}</span>
                </span>
                <input
                  type="range"
                  min={15}
                  max={300}
                  step={15}
                  value={rollupSec}
                  onChange={(e) => setRollupSec(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
            </>
          ) : null}

          {preset === 'rag' ? (
            <>
              <div className="space-y-1.5">
                <span className="block font-mono text-[11px] text-[#8a8984]">
                  SAMPLE QUERY
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {RAG_QUERIES.map((q) => (
                    <button
                      key={q.key}
                      type="button"
                      aria-pressed={ragQuery === q.key}
                      onClick={() => setRagQuery(q.key)}
                      className={cn(
                        'rounded-[2px] border px-2.5 py-1 font-mono text-[10px] transition-colors',
                        ragQuery === q.key
                          ? 'border-[#ff4d00] bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                          : 'border-[#f0ede6]/16 bg-[#0a0b0c] text-[#8a8984] hover:text-[#f0ede6]'
                      )}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>VECTOR WEIGHT (%)</span>
                  <span className="text-[#f0ede6]">{`${vectorWeight}% / ${100 - vectorWeight}% BM25`}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={vectorWeight}
                  onChange={(e) => setVectorWeight(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>RRF K</span>
                  <span className="text-[#f0ede6]">{rrfK}</span>
                </span>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={10}
                  value={rrfK}
                  onChange={(e) => setRrfK(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="flex justify-between font-mono text-[11px] text-[#8a8984]">
                  <span>TOP K</span>
                  <span className="text-[#f0ede6]">{topK}</span>
                </span>
                <input
                  type="range"
                  min={2}
                  max={5}
                  step={1}
                  value={topK}
                  onChange={(e) => setTopK(Number(e.target.value))}
                  className="w-full accent-[#ff4d00]"
                />
              </label>
            </>
          ) : null}

          {preset === 'cli' ? (
            <>
              <div className="space-y-1.5">
                <span className="block font-mono text-[11px] text-[#8a8984]">
                  TEMPLATE
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CLI_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.key}
                      type="button"
                      aria-pressed={cliTemplate === tpl.key}
                      onClick={() => setCliTemplate(tpl.key)}
                      className={cn(
                        'rounded-[2px] border px-2.5 py-1 font-mono text-[10px] transition-colors',
                        cliTemplate === tpl.key
                          ? 'border-[#ff4d00] bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                          : 'border-[#f0ede6]/16 bg-[#0a0b0c] text-[#8a8984] hover:text-[#f0ede6]'
                      )}
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  aria-pressed={strictTs}
                  onClick={() => setStrictTs((v) => !v)}
                  className={cn(
                    'rounded-[2px] border px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors',
                    strictTs
                      ? 'border-[#ff4d00] bg-[#ff4d00]/12 text-[#ff4d00]'
                      : 'border-[#f0ede6]/16 bg-[#0a0b0c] text-[#8a8984]'
                  )}
                >
                  {`Strict TS: ${strictTs ? 'ON' : 'OFF'}`}
                </button>
                <button
                  type="button"
                  aria-pressed={ciWorkflow}
                  onClick={() => setCiWorkflow((v) => !v)}
                  className={cn(
                    'rounded-[2px] border px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors',
                    ciWorkflow
                      ? 'border-[#ff4d00] bg-[#ff4d00]/12 text-[#ff4d00]'
                      : 'border-[#f0ede6]/16 bg-[#0a0b0c] text-[#8a8984]'
                  )}
                >
                  {`CI Workflow: ${ciWorkflow ? 'ON' : 'OFF'}`}
                </button>
                <button
                  type="button"
                  aria-pressed={dryRunMode}
                  onClick={() => setDryRunMode((v) => !v)}
                  className={cn(
                    'rounded-[2px] border px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors',
                    dryRunMode
                      ? 'border-[#f0ede6]/45 bg-[#181a1f] text-[#f0ede6]'
                      : 'border-[#ff4d00] bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                  )}
                >
                  {`Dry-Run Mode: ${dryRunMode ? 'ON' : 'OFF'}`}
                </button>
              </div>
            </>
          ) : null}

          {preset === 'oracle' ? (
            <>
              <div className="space-y-1.5">
                <span className="block font-mono text-[11px] text-[#8a8984]">
                  {locale === 'tr' ? 'MODÜL' : 'MODULE'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ORACLE_MODULES.map((mod) => (
                    <button
                      key={mod.key}
                      type="button"
                      aria-pressed={oracleModule === mod.key}
                      onClick={() => setOracleModule(mod.key)}
                      className={cn(
                        'rounded-[2px] border px-2.5 py-1 font-mono text-[10px] transition-colors',
                        oracleModule === mod.key
                          ? 'border-[#ff4d00] bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                          : 'border-[#f0ede6]/16 bg-[#0a0b0c] text-[#8a8984] hover:text-[#f0ede6]'
                      )}
                    >
                      {locale === 'tr' ? mod.labelTr : mod.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block font-mono text-[11px] text-[#8a8984]">
                  {locale === 'tr' ? 'ÜYELİK PLANI' : 'MEMBERSHIP TIER'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ORACLE_TIERS.map((tier) => (
                    <button
                      key={tier.key}
                      type="button"
                      aria-pressed={oracleTier === tier.key}
                      onClick={() => setOracleTier(tier.key)}
                      className={cn(
                        'rounded-[2px] border px-2.5 py-1 font-mono text-[10px] transition-colors',
                        oracleTier === tier.key
                          ? 'border-[#ff4d00] bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                          : 'border-[#f0ede6]/16 bg-[#0a0b0c] text-[#8a8984] hover:text-[#f0ede6]'
                      )}
                    >
                      {tier.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block font-mono text-[11px] text-[#8a8984]">
                  {locale === 'tr' ? 'AI PERSONA KATMANI' : 'AI PERSONA TIER'}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ORACLE_PERSONAS.map((persona) => (
                    <button
                      key={persona.key}
                      type="button"
                      aria-pressed={oraclePersona === persona.key}
                      onClick={() => setOraclePersona(persona.key)}
                      className={cn(
                        'rounded-[2px] border px-2.5 py-1 font-mono text-[10px] transition-colors',
                        oraclePersona === persona.key
                          ? 'border-[#ff4d00] bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                          : 'border-[#f0ede6]/16 bg-[#0a0b0c] text-[#8a8984] hover:text-[#f0ede6]'
                      )}
                    >
                      {persona.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  aria-pressed={!oracleValidImage}
                  onClick={() => setOracleValidImage((v) => !v)}
                  className={cn(
                    'rounded-[2px] border px-3 py-1.5 font-mono text-[10px] tracking-[0.08em] uppercase transition-colors',
                    oracleValidImage
                      ? 'border-[#f0ede6]/30 bg-[#181a1f] text-[#f0ede6]'
                      : 'border-[#ff4d00] bg-[#ff4d00]/14 text-[#ff4d00]'
                  )}
                >
                  {locale === 'tr'
                    ? `Vision: ${oracleValidImage ? 'Geçerli Görsel' : 'Troll / Alakasız'}`
                    : `Vision: ${oracleValidImage ? 'Valid Image' : 'Troll / Invalid'}`}
                </button>
                <button
                  type="button"
                  aria-pressed={oracleRedactPii}
                  onClick={() => setOracleRedactPii((v) => !v)}
                  className={cn(
                    'rounded-[2px] border px-3 py-1.5 font-mono text-[10px] tracking-[0.08em] uppercase transition-colors',
                    oracleRedactPii
                      ? 'border-[#ff4d00] bg-[#ff4d00]/12 text-[#ff4d00]'
                      : 'border-[#f0ede6]/16 bg-[#0a0b0c] text-[#8a8984]'
                  )}
                >
                  {`redactPII: ${oracleRedactPii ? 'ON' : 'OFF'}`}
                </button>
              </div>
            </>
          ) : null}

          <button
            type="button"
            onClick={resetActive}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase transition-colors hover:text-[#ff4d00]"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{dict.reset}</span>
          </button>
        </div>

        <div className="lg:col-span-7">
          <div className="blueprint-grid flex min-h-[210px] flex-col justify-center rounded-[2px] border border-[#f0ede6]/12 bg-[#0a0b0c] p-5">
            {preset === 'motion' ? (
              <div className="space-y-4">
                <div className="relative h-14 overflow-hidden border border-[#f0ede6]/10 bg-[#121316]/80 px-3">
                  <motion.div
                    key={`${replayCount}-${stiffness}-${damping}-${delayMs}`}
                    initial={{ x: 0 }}
                    animate={{ x: 'calc(100% - 48px)' }}
                    transition={{
                      type: 'spring',
                      stiffness,
                      damping,
                      delay: delayMs / 1000,
                    }}
                    className="flex h-full w-full items-center"
                  >
                    <div
                      className="h-8 w-8 rounded-[2px]"
                      style={{
                        backgroundColor: accentOrange ? '#ff4d00' : '#f0ede6',
                      }}
                    />
                  </motion.div>
                </div>
                <svg
                  viewBox="0 0 320 110"
                  className="h-24 w-full"
                  role="img"
                  aria-label="Spring response curve"
                >
                  <line
                    x1={0}
                    x2={320}
                    y1={26}
                    y2={26}
                    stroke="rgba(240,237,230,0.16)"
                    strokeDasharray="3 3"
                  />
                  <path
                    d={springPath}
                    fill="none"
                    stroke={accentOrange ? '#ff4d00' : '#f0ede6'}
                    strokeWidth={2}
                  />
                </svg>
              </div>
            ) : null}

            {preset === 'queue' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      THROUGHPUT
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#f0ede6]">
                      {`${queueStats.effectiveThroughput}/m`}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      CLAIM P95
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#ff4d00]">
                      {`${queueStats.claimMs} ms`}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      SUCCESS
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#f0ede6]">
                      {`${queueStats.successPct.toFixed(2)}%`}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      DLQ EST.
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#8a8984]">
                      {queueStats.dlqEstimate}
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5">
                  {Array.from({ length: workers }).map((_, idx) => {
                    const fillPct = Math.max(
                      18,
                      Math.min(100, 96 - failureRate * 1.1 - idx * 4)
                    );
                    return (
                      <div key={idx} className="flex items-center gap-2 font-mono text-[10px]">
                        <span className="w-12 text-[#8a8984]">{`W-0${idx + 1}`}</span>
                        <div className="h-2.5 flex-1 bg-[#181a1f]">
                          <div
                            className="h-full bg-[#ff4d00] transition-all duration-200"
                            style={{ width: `${fillPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {preset === 'sync' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      ROUND TRIPS
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#f0ede6]">
                      {syncStats.roundTrips}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      TOTAL SYNC
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#ff4d00]">
                      {`${syncStats.totalSyncMs} ms`}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      AUTO MERGED
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#f0ede6]">
                      {syncStats.autoMerged}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      REVIEW
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#8a8984]">
                      {syncStats.manualReview}
                    </p>
                  </div>
                </div>
                <div className="flex h-12 items-end gap-1 border-b border-[#f0ede6]/14 pb-1">
                  {Array.from({ length: Math.min(20, syncStats.roundTrips) }).map((_, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-[#ff4d00]/80 transition-all duration-200"
                      style={{
                        height: `${Math.max(25, Math.min(100, 45 + ((i * 19 + conflictRate * 3) % 55)))}%`,
                      }}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {preset === 'shader' ? (
              <svg
                viewBox="0 0 360 124"
                className="h-32 w-full"
                role="img"
                aria-label="Simulated GLSL wave and chromatic split"
              >
                <line
                  x1={0}
                  x2={360}
                  y1={62}
                  y2={62}
                  stroke="rgba(240,237,230,0.1)"
                />
                <path
                  d={buildWavePath(amplitude, frequency, -rgbOffset * 0.08)}
                  fill="none"
                  stroke="rgba(255, 77, 0, 0.72)"
                  strokeWidth={2}
                />
                <path
                  d={buildWavePath(amplitude, frequency, 0)}
                  fill="none"
                  stroke="#f0ede6"
                  strokeWidth={1.6}
                />
                <path
                  d={buildWavePath(amplitude, frequency, rgbOffset * 0.08)}
                  fill="none"
                  stroke="rgba(138, 137, 132, 0.65)"
                  strokeWidth={1.4}
                  strokeDasharray="4 3"
                />
              </svg>
            ) : null}

            {preset === 'slo' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      BUDGET LEFT
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#f0ede6]">
                      {`${sloStats.remainingMin} m`}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      BURN RATE
                    </p>
                    <p
                      className={cn(
                        'mt-1 font-mono text-sm font-semibold',
                        sloStats.burnRate > 1 ? 'text-[#ff4d00]' : 'text-[#f0ede6]'
                      )}
                    >
                      {`${sloStats.burnRate.toFixed(2)}x`}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      P95 READ
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#f0ede6]">
                      {`${sloStats.p95ReadMs} ms`}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      DEDUP SAVED
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#ff4d00]">
                      {`${sloStats.dedupSavedPct}%`}
                    </p>
                  </div>
                </div>
                <div className="flex h-20 items-end gap-1.5 border-b border-[#f0ede6]/14 pb-1">
                  {sloStats.slices.map((slice) => (
                    <div
                      key={slice.idx}
                      className={cn(
                        'flex-1 transition-all duration-200',
                        slice.breached ? 'bg-[#ff4d00]' : 'bg-[#f0ede6]/65'
                      )}
                      style={{ height: `${slice.heightPct}%` }}
                      title={`Slice ${slice.idx + 1}: ${slice.breached ? 'threshold breached' : 'healthy'}`}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {preset === 'rag' ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      RECALL@5
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#f0ede6]">
                      {`${ragStats.recallAt5}%`}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      RETRIEVAL P95
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#ff4d00]">
                      {`${ragStats.retrievalP95Ms} ms`}
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5">
                  {ragStats.visible.map((doc) => {
                    const maxRrf = 1 / (Math.max(1, rrfK) + 1);
                    const confidence =
                      doc.rrf >= maxRrf * 0.965 ? 'HIGH' : 'MED';
                    return (
                      <div
                        key={doc.id}
                        className="flex flex-wrap items-center justify-between gap-2 border border-[#f0ede6]/10 bg-[#121316] px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-[#f0ede6]">
                            <span className="mr-2 font-mono text-[10px] text-[#ff4d00]">
                              {doc.id}
                            </span>
                            {doc.title}
                          </p>
                          <p className="mt-0.5 font-mono text-[9px] text-[#8a8984]">
                            {`BM25 #${doc.bm25Rank} · VEC #${doc.vecRank} · RRF ${doc.rrf.toFixed(4)}`}
                          </p>
                        </div>
                        <span
                          className={cn(
                            'rounded-[1px] border px-1.5 py-0.5 font-mono text-[9px] uppercase',
                            confidence === 'HIGH'
                              ? 'border-[#ff4d00]/55 bg-[#ff4d00]/10 text-[#ff4d00]'
                              : 'border-[#f0ede6]/16 text-[#8a8984]'
                          )}
                        >
                          {confidence}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {preset === 'cli' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      STARTUP
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#f0ede6]">
                      {`${cliStats.startupMs} ms`}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      FILES
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#f0ede6]">
                      {cliStats.fileCount}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      SCHEMA
                    </p>
                    <p className="mt-1 font-mono text-xs font-semibold text-[#f0ede6]">
                      ZOD VALID
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      MODE
                    </p>
                    <p
                      className={cn(
                        'mt-1 font-mono text-xs font-semibold',
                        dryRunMode ? 'text-[#f0ede6]' : 'text-[#ff4d00]'
                      )}
                    >
                      {dryRunMode ? 'DRY-RUN' : 'WRITE'}
                    </p>
                  </div>
                </div>
                <div className="space-y-1 border border-[#f0ede6]/10 bg-[#0d0e11] p-3 font-mono text-[11px]">
                  {cliStats.diff.map((entry) => {
                    const symbol =
                      entry.op === 'create'
                        ? '+ create'
                        : entry.op === 'update'
                          ? '~ update'
                          : '= skip';
                    const colorClass =
                      entry.op === 'create'
                        ? 'text-[#ff4d00]'
                        : entry.op === 'update'
                          ? 'text-[#f0ede6]'
                          : 'text-[#8a8984]';
                    return (
                      <div key={entry.path} className={cn('flex gap-3', colorClass)}>
                        <span className="w-16 shrink-0">{symbol}</span>
                        <span className="truncate">{entry.path}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
            {preset === 'oracle' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      QUOTA
                    </p>
                    <p className="mt-1 font-mono text-xs font-semibold text-[#f0ede6]">
                      {oracleStats.quotaLabel}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      PERSONA GATE
                    </p>
                    <p
                      className={cn(
                        'mt-1 font-mono text-xs font-semibold',
                        oracleStats.personaAllowed
                          ? 'text-[#f0ede6]'
                          : 'text-[#ff4d00]'
                      )}
                    >
                      {oracleStats.personaAllowed ? 'PASS' : 'LOCKED'}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      VISION / PII
                    </p>
                    <p
                      className={cn(
                        'mt-1 font-mono text-[10px] font-semibold',
                        oracleStats.visionBlocked ||
                          (oracleStats.isDreamModule && !oracleRedactPii)
                          ? 'text-[#ff4d00]'
                          : 'text-[#f0ede6]'
                      )}
                    >
                      {oracleStats.visionPiiLabel}
                    </p>
                  </div>
                  <div className="border border-[#f0ede6]/10 bg-[#121316] p-3">
                    <p className="font-mono text-[9px] text-[#8a8984] uppercase">
                      PIPELINE
                    </p>
                    <p
                      className={cn(
                        'mt-1 font-mono text-xs font-semibold',
                        oracleStats.pipelineStatus === 'PASS'
                          ? 'text-[#f0ede6]'
                          : 'text-[#ff4d00]'
                      )}
                    >
                      {oracleStats.pipelineStatus}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {oracleStats.steps.map((step) => {
                    const isAlert =
                      step.state === 'BLOCKED' || step.state === 'LOCKED';
                    const isPass = step.state === 'PASS';
                    return (
                      <div
                        key={step.code}
                        className={cn(
                          'rounded-[2px] border px-2.5 py-2.5 font-mono',
                          isAlert
                            ? 'border-[#ff4d00] bg-[#ff4d00]/14 text-[#ff4d00]'
                            : isPass
                              ? 'border-[#f0ede6]/25 bg-[#121316] text-[#f0ede6]'
                              : 'border-[#f0ede6]/10 bg-[#0d0e11] text-[#8a8984]/60'
                        )}
                      >
                        <p className="text-[9px] opacity-80">{step.code}</p>
                        <p className="mt-0.5 text-[10px] font-semibold">
                          {step.label}
                        </p>
                        <p className="mt-1 text-[9px] uppercase">{step.state}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-2 border-t border-[#f0ede6]/10 pt-4">
        <p className="font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
          {dict.configLabel}
        </p>
        <pre className="overflow-x-auto rounded-[2px] border border-[#f0ede6]/10 bg-[#0a0b0c] p-3 font-mono text-[11px] leading-relaxed text-[#f0ede6]/85">
          {configSummary}
        </pre>
        <p className="font-mono text-[10px] text-[#8a8984]">
          {dict.simulationNotice}
        </p>
      </div>
    </HardwareModule>
  );
}
