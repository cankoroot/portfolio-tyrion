'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { getDictionary } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { Locale, PlaygroundPresetId } from '@/types/content';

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
          (Math.cos(wd * t) + (zeta / Math.sqrt(Math.max(0.0001, 1 - zeta * zeta))) * Math.sin(wd * t));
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
      midY +
      Math.sin(u * Math.PI * 2 * frequency + phaseOffset) * ampPx * env;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export interface InteractivePlaygroundProps {
  locale: Locale;
  initialPreset?: PlaygroundPresetId;
}

export function InteractivePlayground({
  locale,
  initialPreset = 'motion',
}: InteractivePlaygroundProps) {
  const dict = getDictionary(locale).lab.playground;
  const [preset, setPreset] = React.useState<PlaygroundPresetId>(initialPreset);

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

  const springPath = React.useMemo(
    () => buildSpringCurvePath(stiffness, damping),
    [stiffness, damping]
  );

  const queueStats = React.useMemo(() => {
    const rawThroughput = workers * 280;
    const retryOverhead = 1 + failureRate / 100 * (backoffMs / 350);
    const effectiveThroughput = Math.round(rawThroughput / retryOverhead);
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
    } else {
      setAmplitude(68);
      setFrequency(4);
      setRgbOffset(5);
    }
  };

  const presetTabs: PlaygroundPresetId[] = ['motion', 'queue', 'sync', 'shader'];

  return (
    <HardwareModule tone="chassis" className="p-5 sm:p-6">
      <div className="flex flex-col gap-4 border-b border-[#f0ede6]/12 pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] tracking-[0.18em] text-[#ff4d00] uppercase">
            {dict.eyebrow}
          </p>
          <h3 className="font-display mt-1 text-lg font-semibold text-[#f0ede6]">
            {dict.title}
          </h3>
        </div>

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
