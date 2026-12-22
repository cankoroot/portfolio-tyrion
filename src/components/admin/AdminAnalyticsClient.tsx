'use client';

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Globe2,
  Monitor,
  RefreshCw,
  Search,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { cn } from '@/lib/utils';
import type {
  AnalyticsContentDetailDTO,
  AnalyticsDailyPoint,
  AnalyticsDeviceBreakdown,
  AnalyticsMode,
  AnalyticsOverviewDTO,
  AnalyticsRange,
} from '@/types/analytics';

const RANGE_OPTIONS: { value: AnalyticsRange; label: string }[] = [
  { value: '24h', label: '24S' },
  { value: '7d', label: '7G' },
  { value: '30d', label: '30G' },
  { value: 'all', label: 'TÜMÜ' },
];

type PostFilter = 'ALL' | 'NEWS' | 'ARTICLE';

function formatNumber(value: number): string {
  return value.toLocaleString('tr-TR');
}

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatShortDate(dateUtc: string): string {
  const parts = dateUtc.split('-');
  if (parts.length !== 3) return dateUtc;
  return `${parts[2]}.${parts[1]}`;
}

function formatReferrerLabel(domain: string): string {
  if (!domain || domain === 'direct') {
    return 'Doğrudan (direct)';
  }
  return domain;
}

function formatPageSlug(slug: string): string {
  if (slug === '/') return '/ (Ana Sayfa)';
  return slug;
}

function DeviceSegmentBar({ devices }: { devices: AnalyticsDeviceBreakdown }) {
  const total = devices.desktop + devices.mobile + devices.tablet;
  const desktopPct = total > 0 ? (devices.desktop / total) * 100 : 0;
  const mobilePct = total > 0 ? (devices.mobile / total) * 100 : 0;
  const tabletPct = total > 0 ? (devices.tablet / total) * 100 : 0;

  const rows = [
    {
      key: 'desktop',
      label: 'Masaüstü',
      icon: Monitor,
      count: devices.desktop,
      pct: desktopPct,
      swatch: 'bg-[#ff4d00]',
    },
    {
      key: 'mobile',
      label: 'Mobil',
      icon: Smartphone,
      count: devices.mobile,
      pct: mobilePct,
      swatch: 'bg-[#f0ede6]',
    },
    {
      key: 'tablet',
      label: 'Tablet',
      icon: Tablet,
      count: devices.tablet,
      pct: tabletPct,
      swatch: 'bg-[#8a8984]',
    },
  ];

  return (
    <div className="space-y-4">
      <div
        className="flex h-3 w-full overflow-hidden border border-[#f0ede6]/14 bg-[#0a0b0c]"
        role="img"
        aria-label={`Masaüstü ${Math.round(desktopPct)}%, Mobil ${Math.round(mobilePct)}%, Tablet ${Math.round(tabletPct)}%`}
      >
        {total > 0 ? (
          <>
            {desktopPct > 0 ? (
              <div
                className="h-full bg-[#ff4d00] transition-all duration-300"
                style={{ width: `${desktopPct}%` }}
              />
            ) : null}
            {mobilePct > 0 ? (
              <div
                className="h-full bg-[#f0ede6] transition-all duration-300"
                style={{ width: `${mobilePct}%` }}
              />
            ) : null}
            {tabletPct > 0 ? (
              <div
                className="h-full bg-[#8a8984] transition-all duration-300"
                style={{ width: `${tabletPct}%` }}
              />
            ) : null}
          </>
        ) : (
          <div className="h-full w-full bg-[#181a1f]" />
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <div
              key={row.key}
              className="rounded-[2px] border border-[#f0ede6]/10 bg-[#0a0b0c]/60 p-2.5"
            >
              <div className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.1em] text-[#8a8984] uppercase">
                <span className={cn('h-2 w-2 shrink-0', row.swatch)} />
                <Icon className="h-3 w-3 shrink-0" />
                <span className="truncate">{row.label}</span>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between gap-1 font-mono">
                <span className="text-sm font-medium text-[#f0ede6]">
                  {formatNumber(row.count)}
                </span>
                <span className="text-[11px] text-[#8a8984]">
                  {total > 0 ? `${Math.round(row.pct)}%` : '0%'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DailyTrafficChart({ series }: { series: AnalyticsDailyPoint[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (series.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center border border-dashed border-[#f0ede6]/14 bg-[#0a0b0c]/50 font-mono text-xs text-[#8a8984]">
        Bu zaman aralığında günlük trafik verisi bulunmuyor.
      </div>
    );
  }

  const width = 820;
  const height = 240;
  const padLeft = 46;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxValue = Math.max(
    4,
    ...series.map((point) => Math.max(point.views, point.uniqueVisitors))
  );
  const yCeiling = Math.ceil(maxValue * 1.15);

  const getX = (idx: number): number => {
    if (series.length === 1) return padLeft + plotW / 2;
    return padLeft + (idx / (series.length - 1)) * plotW;
  };
  const getY = (val: number): number => {
    return padTop + plotH - (val / yCeiling) * plotH;
  };

  const viewsPolyline = series
    .map((pt, idx) => `${getX(idx).toFixed(1)},${getY(pt.views).toFixed(1)}`)
    .join(' ');
  const uniquePolyline = series
    .map(
      (pt, idx) => `${getX(idx).toFixed(1)},${getY(pt.uniqueVisitors).toFixed(1)}`
    )
    .join(' ');

  const areaPath =
    series.length === 1
      ? `M ${getX(0) - 18},${padTop + plotH} L ${getX(0) - 18},${getY(series[0].views)} L ${getX(0) + 18},${getY(series[0].views)} L ${getX(0) + 18},${padTop + plotH} Z`
      : `M ${getX(0).toFixed(1)},${(padTop + plotH).toFixed(1)} ` +
        series
          .map((pt, idx) => `L ${getX(idx).toFixed(1)},${getY(pt.views).toFixed(1)}`)
          .join(' ') +
        ` L ${getX(series.length - 1).toFixed(1)},${(padTop + plotH).toFixed(1)} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    ratio,
    value: Math.round(yCeiling * ratio),
    y: padTop + plotH - ratio * plotH,
  }));

  const labelStep = series.length <= 7 ? 1 : Math.ceil(series.length / 6);
  const activePoint =
    hoveredIdx !== null && series[hoveredIdx] ? series[hoveredIdx] : null;
  const activeIdx = hoveredIdx !== null && series[hoveredIdx] ? hoveredIdx : null;
  const columnWidth = series.length === 1 ? plotW : plotW / (series.length - 1);

  return (
    <div className="space-y-3">
      <div className="flex min-h-[24px] flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
        <div className="flex items-center gap-4 text-[#8a8984]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-[2px] w-4 bg-[#ff4d00]" />
            <span>Görüntülenme</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-[2px] w-4 border-t border-dashed border-[#f0ede6]/70" />
            <span>Günlük Tekil</span>
          </span>
        </div>

        {activePoint ? (
          <div className="inline-flex items-center gap-3 rounded-[2px] border border-[#ff4d00]/50 bg-[#0a0b0c] px-2.5 py-0.5 text-[11px]">
            <span className="text-[#8a8984]">{activePoint.dateUtc}</span>
            <span className="text-[#ff4d00]">
              {`${formatNumber(activePoint.views)} gör.`}
            </span>
            <span className="text-[#f0ede6]">
              {`${formatNumber(activePoint.uniqueVisitors)} tekil`}
            </span>
          </div>
        ) : (
          <span className="text-[10px] tracking-[0.12em] text-[#8a8984] uppercase">
            Detay için grafik üzerine gelin
          </span>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full min-w-[520px]"
          role="img"
          aria-label="Günlük görüntülenme ve tekil ziyaretçi grafiği"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="carbonViewsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff4d00" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#ff4d00" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => (
            <g key={tick.ratio}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={tick.y}
                y2={tick.y}
                stroke="rgba(240, 237, 230, 0.08)"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 3}
                textAnchor="end"
                fill="#8a8984"
                fontSize="10"
                fontFamily="var(--font-mono), monospace"
              >
                {tick.value}
              </text>
            </g>
          ))}

          <path d={areaPath} fill="url(#carbonViewsFill)" />

          {series.length > 1 ? (
            <>
              <polyline
                fill="none"
                stroke="#ff4d00"
                strokeWidth="2"
                strokeLinejoin="miter"
                points={viewsPolyline}
              />
              <polyline
                fill="none"
                stroke="rgba(240, 237, 230, 0.65)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
                points={uniquePolyline}
              />
            </>
          ) : null}

          {activeIdx !== null ? (
            <>
              <line
                x1={getX(activeIdx)}
                x2={getX(activeIdx)}
                y1={padTop}
                y2={padTop + plotH}
                stroke="rgba(255, 77, 0, 0.45)"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <circle
                cx={getX(activeIdx)}
                cy={getY(series[activeIdx].views)}
                r="4"
                fill="#ff4d00"
                stroke="#0a0b0c"
                strokeWidth="1.5"
              />
              <circle
                cx={getX(activeIdx)}
                cy={getY(series[activeIdx].uniqueVisitors)}
                r="3.5"
                fill="#f0ede6"
                stroke="#0a0b0c"
                strokeWidth="1.5"
              />
            </>
          ) : null}

          {series.map((pt, idx) => {
            const x = getX(idx);
            const showLabel =
              idx === 0 || idx === series.length - 1 || idx % labelStep === 0;
            const hitX =
              series.length === 1
                ? padLeft
                : Math.max(padLeft, x - columnWidth / 2);
            const hitW =
              series.length === 1
                ? plotW
                : Math.min(width - padRight - hitX, columnWidth);

            return (
              <g key={pt.dateUtc}>
                {series.length === 1 ? (
                  <>
                    <circle
                      cx={x}
                      cy={getY(pt.views)}
                      r="4"
                      fill="#ff4d00"
                    />
                    <circle
                      cx={x}
                      cy={getY(pt.uniqueVisitors)}
                      r="3"
                      fill="#f0ede6"
                    />
                  </>
                ) : null}
                {showLabel ? (
                  <text
                    x={x}
                    y={height - 10}
                    textAnchor="middle"
                    fill="#8a8984"
                    fontSize="10"
                    fontFamily="var(--font-mono), monospace"
                  >
                    {formatShortDate(pt.dateUtc)}
                  </text>
                ) : null}
                <rect
                  x={hitX}
                  y={padTop}
                  width={Math.max(8, hitW)}
                  height={plotH}
                  fill="transparent"
                  tabIndex={0}
                  aria-label={`${pt.dateUtc}: ${pt.views} görüntülenme, ${pt.uniqueVisitors} tekil ziyaretçi`}
                  className="outline-none"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

function MiniDailyBars({ series }: { series: AnalyticsDailyPoint[] }) {
  if (series.length === 0) {
    return (
      <p className="font-mono text-[11px] text-[#8a8984]">
        Henüz günlük kırılım yok.
      </p>
    );
  }

  const maxViews = Math.max(1, ...series.map((d) => d.views));

  return (
    <div className="space-y-2">
      <div className="flex h-20 items-end gap-1 border-b border-[#f0ede6]/12 pb-1">
        {series.map((pt) => {
          const pct = Math.max(4, Math.round((pt.views / maxViews) * 100));
          return (
            <div
              key={pt.dateUtc}
              title={`${pt.dateUtc}: ${pt.views} görüntülenme / ${pt.uniqueVisitors} tekil`}
              className="group relative flex h-full flex-1 items-end"
            >
              <div
                className="w-full bg-[#ff4d00]/80 transition-colors group-hover:bg-[#ff4d00]"
                style={{ height: `${pt.views === 0 ? 2 : pct}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between font-mono text-[10px] text-[#8a8984]">
        <span>{formatShortDate(series[0].dateUtc)}</span>
        <span>{`${series.length} gün`}</span>
        <span>{formatShortDate(series[series.length - 1].dateUtc)}</span>
      </div>
    </div>
  );
}

function ContentDetailDrawer({
  detail,
  loading,
  error,
}: {
  detail: AnalyticsContentDetailDTO | null;
  loading: boolean;
  error: string | null;
}) {
  if (loading) {
    return (
      <HardwareModule tone="carbon" ticks={false} className="p-5">
        <div className="flex items-center gap-2 font-mono text-xs text-[#8a8984]">
          <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#ff4d00]" />
          <span>İçerik telemetrisi yükleniyor...</span>
        </div>
      </HardwareModule>
    );
  }

  if (error || !detail) {
    return (
      <HardwareModule tone="carbon" ticks={false} className="p-5">
        <p className="font-mono text-xs text-[#ff4d00]">
          {error ?? 'Detay verisi alınamadı.'}
        </p>
      </HardwareModule>
    );
  }

  const base = Math.max(1, detail.views);
  const funnelSteps = [
    { key: 'd25', label: '%25', count: detail.depthFunnel.d25 },
    { key: 'd50', label: '%50', count: detail.depthFunnel.d50 },
    { key: 'd75', label: '%75', count: detail.depthFunnel.d75 },
    { key: 'd100', label: '%100', count: detail.depthFunnel.d100 },
  ];

  return (
    <HardwareModule tone="carbon" ticks={false} className="space-y-6 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ede6]/10 pb-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
            {`${detail.postType ?? detail.entityType} // ${detail.slug}`}
          </p>
          <h4 className="font-display mt-1 text-sm font-semibold text-[#f0ede6]">
            {detail.titleTr}
          </h4>
        </div>
        <div className="flex flex-wrap gap-4 font-mono text-[11px] text-[#8a8984]">
          <span>
            Gör:{' '}
            <strong className="text-[#f0ede6]">
              {formatNumber(detail.views)}
            </strong>
          </span>
          <span>
            Tekil:{' '}
            <strong className="text-[#f0ede6]">
              {formatNumber(detail.uniqueVisitors)}
            </strong>
          </span>
          <span>
            Ort. Süre:{' '}
            <strong className="text-[#f0ede6]">
              {formatDuration(detail.avgDurationSec)}
            </strong>
          </span>
        </div>
      </div>

      {detail.views === 0 ? (
        <p className="border border-dashed border-[#f0ede6]/14 bg-[#121316]/60 px-4 py-3 font-mono text-xs text-[#8a8984]">
          Henüz ziyaret yok — ilk ziyarette otomatik dolacak.
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <p className="font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
              Okuma Derinliği Hunisi (%25 → %100)
            </p>
            <div className="space-y-2.5">
              {funnelSteps.map((step) => {
                const ratio = Math.min(100, Math.round((step.count / base) * 100));
                return (
                  <div key={step.key} className="space-y-1">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-[#f0ede6]">{step.label}</span>
                      <span className="text-[#8a8984]">
                        {`${formatNumber(step.count)} (${ratio}%)`}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#181a1f]">
                      <div
                        className="h-full bg-[#ff4d00] transition-all duration-300"
                        style={{ width: `${ratio}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 lg:col-span-4">
            <p className="font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
              İl / Ülke Dağılımı
            </p>
            {detail.provinces.length === 0 ? (
              <p className="font-mono text-[11px] text-[#8a8984]">
                İl verisi bulunmuyor.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {detail.provinces.slice(0, 5).map((prov) => (
                  <li
                    key={`${prov.countryCode}-${prov.region}-${prov.city}`}
                    className="flex items-center justify-between gap-2 border-b border-[#f0ede6]/8 pb-1 font-mono text-[11px]"
                  >
                    <span className="truncate text-[#f0ede6]">
                      {`${prov.city} (${prov.countryCode})`}
                    </span>
                    <span className="shrink-0 text-[#8a8984]">
                      {`${formatNumber(prov.views)} · ${prov.sharePct}%`}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <p className="pt-2 font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
              Trafik Kaynakları
            </p>
            {detail.referrers.length === 0 ? (
              <p className="font-mono text-[11px] text-[#8a8984]">
                Kaynak verisi bulunmuyor.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {detail.referrers.slice(0, 4).map((ref) => (
                  <li
                    key={ref.domain}
                    className="flex items-center justify-between gap-2 border-b border-[#f0ede6]/8 pb-1 font-mono text-[11px]"
                  >
                    <span className="truncate text-[#f0ede6]">
                      {formatReferrerLabel(ref.domain)}
                    </span>
                    <span className="shrink-0 text-[#8a8984]">
                      {formatNumber(ref.views)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-4 lg:col-span-3">
            <div className="space-y-2.5">
              <p className="font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
                Cihaz Dağılımı
              </p>
              <DeviceSegmentBar devices={detail.devices} />
            </div>
            <div className="space-y-2">
              <p className="font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
                Mini Günlük Trafik
              </p>
              <MiniDailyBars series={detail.dailySeries} />
            </div>
          </div>
        </div>
      )}
    </HardwareModule>
  );
}

export function AdminAnalyticsClient({ mode }: { mode: AnalyticsMode }) {
  const [range, setRange] = useState<AnalyticsRange>('30d');
  const [refreshTick, setRefreshTick] = useState(0);
  const [overview, setOverview] = useState<AnalyticsOverviewDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [postFilter, setPostFilter] = useState<PostFilter>('ALL');
  const [query, setQuery] = useState('');

  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [detailData, setDetailData] = useState<AnalyticsContentDetailDTO | null>(
    null
  );
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const selectedSlugRef = useRef<string | null>(null);
  const activeRangeRef = useRef<AnalyticsRange>(range);

  useEffect(() => {
    activeRangeRef.current = range;
  }, [range]);

  useEffect(() => {
    let active = true;

    fetch(`/api/analytics/admin/overview?range=${range}`, {
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return (await res.json()) as AnalyticsOverviewDTO;
      })
      .then((json) => {
        if (!active) return;
        setOverview(json);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError('Analitik verileri yüklenemedi. Lütfen tekrar deneyin.');
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [range, refreshTick]);

  const fetchContentDetail = (slug: string, targetRange: AnalyticsRange) => {
    selectedSlugRef.current = slug;
    setDetailLoading(true);
    setDetailError(null);
    setDetailData(null);

    fetch(
      `/api/analytics/admin/content/${encodeURIComponent(slug)}?type=POST&range=${targetRange}`,
      { cache: 'no-store' }
    )
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return (await res.json()) as AnalyticsContentDetailDTO;
      })
      .then((json) => {
        if (
          selectedSlugRef.current !== slug ||
          activeRangeRef.current !== targetRange
        ) {
          return;
        }
        setDetailData(json);
      })
      .catch(() => {
        if (
          selectedSlugRef.current !== slug ||
          activeRangeRef.current !== targetRange
        ) {
          return;
        }
        setDetailError('İçerik detayı yüklenemedi.');
      })
      .finally(() => {
        if (
          selectedSlugRef.current === slug &&
          activeRangeRef.current === targetRange
        ) {
          setDetailLoading(false);
        }
      });
  };

  const handleRangeChange = (nextRange: AnalyticsRange) => {
    if (nextRange === range) return;
    setLoading(true);
    setError(null);
    setRange(nextRange);
    activeRangeRef.current = nextRange;
    if (selectedSlugRef.current) {
      fetchContentDetail(selectedSlugRef.current, nextRange);
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
    if (selectedSlugRef.current) {
      fetchContentDetail(selectedSlugRef.current, range);
    }
  };

  const handleTogglePost = (slug: string) => {
    if (selectedSlug === slug) {
      selectedSlugRef.current = null;
      setSelectedSlug(null);
      setDetailData(null);
      setDetailError(null);
      setDetailLoading(false);
      return;
    }

    setSelectedSlug(slug);
    fetchContentDetail(slug, range);
  };

  const filteredPosts = useMemo(() => {
    const list = overview?.posts ?? [];
    const needle = query.trim().toLowerCase();
    return list.filter((item) => {
      if (postFilter !== 'ALL' && item.postType !== postFilter) {
        return false;
      }
      if (!needle) return true;
      return (
        item.titleTr.toLowerCase().includes(needle) ||
        item.titleEn.toLowerCase().includes(needle) ||
        item.slug.toLowerCase().includes(needle)
      );
    });
  }, [overview, postFilter, query]);

  const effectiveMode = overview?.mode ?? mode;
  const maxReferrerViews = Math.max(
    1,
    ...(overview?.referrers ?? []).map((r) => r.views)
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b border-[#f0ede6]/12 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
            {'ADMIN // PRIVACY-FIRST TELEMETRY'}
          </p>
          <h1 className="font-display mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#f0ede6] sm:text-3xl">
            Site Analitiği
          </h1>
          <p className="mt-1 text-xs text-[#8a8984]">
            Çerezsiz, ham IP ve User-Agent saklamayan günlük toplu ziyaretçi ve içerik okuma metrikleri.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] p-0.5"
            role="group"
            aria-label="Zaman aralığı"
          >
            {RANGE_OPTIONS.map((opt) => {
              const active = range === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleRangeChange(opt.value)}
                  className={cn(
                    'rounded-[1px] px-3 py-1.5 font-mono text-[11px] font-medium tracking-[0.12em] uppercase transition-colors',
                    active
                      ? 'bg-[#ff4d00] text-[#0a0b0c]'
                      : 'text-[#8a8984] hover:text-[#f0ede6]'
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
          >
            <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
            <span>Yenile</span>
          </Button>
        </div>
      </header>

      {effectiveMode === 'demo' ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[#d97706]/45 bg-[#d97706]/10 px-4 py-2.5 font-mono text-[11px] text-[#fcd34d]">
          <span>
            YEREL DEMO MODU — Sitede gezindikçe sayaçlar canlı artar
          </span>
          <span className="text-[10px] tracking-[0.12em] text-[#fcd34d]/80 uppercase">
            DATABASE_URL bağlı değil
          </span>
        </div>
      ) : null}

      {error ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[#ff4d00]/55 bg-[#ff4d00]/10 px-4 py-3 font-mono text-xs text-[#ff4d00]">
          <span>{error}</span>
          <Button type="button" variant="danger" size="sm" onClick={handleRefresh}>
            Tekrar Dene
          </Button>
        </div>
      ) : null}

      <section
        aria-label="Ana metrikler"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <HardwareModule tone="chassis" className="p-5">
          <p className="font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
            {'01 // Toplam Görüntülenme'}
          </p>
          <p className="font-display mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#f0ede6]">
            {loading && !overview ? '—' : formatNumber(overview?.kpis.totalViews ?? 0)}
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#8a8984]">
            Sayfa + haber + proje
          </p>
        </HardwareModule>

        <HardwareModule tone="chassis" className="p-5">
          <p className="font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
            {'02 // Günlük Tekil Ziyaretçi'}
          </p>
          <p className="font-display mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#f0ede6]">
            {loading && !overview
              ? '—'
              : formatNumber(overview?.kpis.uniqueVisitors ?? 0)}
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#8a8984]">
            48 saatlik tuzlu HMAC özeti
          </p>
        </HardwareModule>

        <HardwareModule tone="chassis" className="p-5">
          <p className="font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
            {'03 // Aktif İl Sayısı'}
          </p>
          <p className="font-display mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#f0ede6]">
            {loading && !overview
              ? '—'
              : formatNumber(overview?.kpis.activeProvinces ?? 0)}
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#8a8984]">
            Bellek içi geo başlıkları
          </p>
        </HardwareModule>

        <HardwareModule tone="chassis" className="p-5">
          <p className="font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
            {'04 // Ort. Okuma Derinliği'}
          </p>
          <p className="font-display mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#ff4d00]">
            {loading && !overview
              ? '—'
              : `%${Math.round(overview?.kpis.avgReadDepthPct ?? 0)}`}
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#8a8984]">
            {`Ort. süre: ${loading && !overview ? '—' : formatDuration(overview?.kpis.avgDurationSec ?? 0)} dk`}
          </p>
        </HardwareModule>
      </section>

      <HardwareModule tone="chassis" className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
              {'TRAFİK // GÜNLÜK SERİ'}
            </p>
            <h2 className="font-display mt-1 text-lg font-semibold text-[#f0ede6]">
              Günlük Görüntülenme ve Tekil Ziyaretçi
            </h2>
          </div>
          {loading ? (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#8a8984]">
              <RefreshCw className="h-3 w-3 animate-spin text-[#ff4d00]" />
              <span>Güncelleniyor...</span>
            </span>
          ) : null}
        </div>
        <DailyTrafficChart series={overview?.dailySeries ?? []} />
      </HardwareModule>

      <div className="grid gap-6 lg:grid-cols-12">
        <HardwareModule tone="chassis" className="p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
                {'COĞRAFYA // İL BAZLI SIRALAMA'}
              </p>
              <h2 className="font-display mt-1 text-lg font-semibold text-[#f0ede6]">
                İl / Ülke Dağılımı
              </h2>
            </div>
            <Globe2 className="h-4 w-4 text-[#8a8984]" />
          </div>

          {(overview?.provinces.length ?? 0) === 0 ? (
            <div className="flex h-40 items-center justify-center border border-dashed border-[#f0ede6]/14 bg-[#0a0b0c]/50 font-mono text-xs text-[#8a8984]">
              Henüz il / ülke kırılımı oluşmadı.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[440px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#f0ede6]/14 font-mono text-[10px] tracking-[0.12em] text-[#8a8984] uppercase">
                    <th className="py-2 pr-3 font-medium">#</th>
                    <th className="py-2 pr-3 font-medium">İl / Ülke</th>
                    <th className="py-2 pr-3 text-right font-medium">Gör.</th>
                    <th className="py-2 pr-3 text-right font-medium">Tekil</th>
                    <th className="py-2 font-medium">Pay</th>
                  </tr>
                </thead>
                <tbody>
                  {(overview?.provinces ?? []).map((prov, index) => (
                    <tr
                      key={`${prov.countryCode}-${prov.region}-${prov.city}`}
                      className="border-b border-[#f0ede6]/8 font-mono text-xs"
                    >
                      <td className="py-2.5 pr-3 text-[#8a8984]">
                        {String(index + 1).padStart(2, '0')}
                      </td>
                      <td className="py-2.5 pr-3 text-[#f0ede6]">
                        <span>{prov.city}</span>
                        <span className="ml-2 text-[10px] text-[#8a8984]">
                          {prov.countryCode}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-right text-[#f0ede6]">
                        {formatNumber(prov.views)}
                      </td>
                      <td className="py-2.5 pr-3 text-right text-[#8a8984]">
                        {formatNumber(prov.uniqueVisitors)}
                      </td>
                      <td className="w-40 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="h-2 flex-1 bg-[#181a1f]">
                            <div
                              className="h-full bg-[#ff4d00]"
                              style={{
                                width: `${Math.min(100, Math.max(2, prov.sharePct))}%`,
                              }}
                            />
                          </div>
                          <span className="w-10 text-right text-[11px] text-[#8a8984]">
                            {`${prov.sharePct}%`}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </HardwareModule>

        <div className="space-y-6 lg:col-span-5">
          <HardwareModule tone="chassis" className="p-5 sm:p-6">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
              {'CİHAZ // KABA SINIF'}
            </p>
            <h2 className="font-display mt-1 mb-4 text-base font-semibold text-[#f0ede6]">
              Cihaz Dağılımı
            </h2>
            <DeviceSegmentBar
              devices={
                overview?.devices ?? { desktop: 0, mobile: 0, tablet: 0 }
              }
            />
          </HardwareModule>

          <HardwareModule tone="chassis" className="p-5 sm:p-6">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
              {'KAYNAKLAR // REFERRER DOMAIN'}
            </p>
            <h2 className="font-display mt-1 mb-3 text-base font-semibold text-[#f0ede6]">
              Trafik Kaynakları
            </h2>
            {(overview?.referrers.length ?? 0) === 0 ? (
              <p className="font-mono text-xs text-[#8a8984]">
                Henüz kaynak kaydı bulunmuyor.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {(overview?.referrers ?? []).slice(0, 6).map((ref) => {
                  const pct = Math.max(
                    3,
                    Math.round((ref.views / maxReferrerViews) * 100)
                  );
                  return (
                    <li key={ref.domain} className="space-y-1 font-mono text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[#f0ede6]">
                          {formatReferrerLabel(ref.domain)}
                        </span>
                        <span className="shrink-0 text-[#8a8984]">
                          {formatNumber(ref.views)}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-[#181a1f]">
                        <div
                          className="h-full bg-[#ff4d00]/75"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </HardwareModule>

          <HardwareModule tone="chassis" className="p-5 sm:p-6">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
              {'ROTA // EN ÇOK ZİYARET EDİLEN'}
            </p>
            <h2 className="font-display mt-1 mb-3 text-base font-semibold text-[#f0ede6]">
              Sayfalar
            </h2>
            {(overview?.pages.length ?? 0) === 0 ? (
              <p className="font-mono text-xs text-[#8a8984]">
                Henüz sayfa kaydı bulunmuyor.
              </p>
            ) : (
              <ul className="divide-y divide-[#f0ede6]/8">
                {(overview?.pages ?? []).slice(0, 6).map((pg) => (
                  <li
                    key={`${pg.entityType}-${pg.entitySlug}`}
                    className="flex items-center justify-between gap-3 py-2 font-mono text-xs"
                  >
                    <span className="truncate text-[#f0ede6]">
                      {formatPageSlug(pg.entitySlug)}
                    </span>
                    <span className="shrink-0 text-[#8a8984]">
                      {`${formatNumber(pg.views)} gör · ${formatNumber(pg.uniqueVisitors)} tekil`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </HardwareModule>
        </div>
      </div>

      <HardwareModule tone="chassis" className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 border-b border-[#f0ede6]/12 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
              {'İÇERİK ANALİTİĞİ // HABER & MAKALE'}
            </p>
            <h2 className="font-display mt-1 text-lg font-semibold text-[#f0ede6]">
              Madde Madde Haber ve Yazı Performansı
            </h2>
            <p className="mt-1 text-xs text-[#8a8984]">
              Okuma derinliği hunisi (%25 → %100), il dağılımı ve trafik kaynağı detayları için herhangi bir satıra tıklayın.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div
              className="inline-flex rounded-[2px] border border-[#f0ede6]/16 bg-[#0a0b0c] p-0.5"
              role="group"
              aria-label="İçerik türü filtresi"
            >
              {(
                [
                  { id: 'ALL', label: 'TÜMÜ' },
                  { id: 'NEWS', label: 'HABERLER' },
                  { id: 'ARTICLE', label: 'MAKALELER' },
                ] as { id: PostFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPostFilter(tab.id)}
                  className={cn(
                    'rounded-[1px] px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.12em] uppercase transition-colors',
                    postFilter === tab.id
                      ? 'bg-[#ff4d00] text-[#0a0b0c]'
                      : 'text-[#8a8984] hover:text-[#f0ede6]'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8a8984]" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Başlık veya slug ara..."
                aria-label="Haber veya makale ara"
                className="h-8 w-full rounded-[2px] border border-[#f0ede6]/16 bg-[#0a0b0c] pl-8 pr-3 font-mono text-xs text-[#f0ede6] placeholder:text-[#8a8984]/70 focus:border-[#ff4d00] focus:outline-none sm:w-56"
              />
            </div>
          </div>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="mt-5 flex h-28 items-center justify-center border border-dashed border-[#f0ede6]/14 bg-[#0a0b0c]/50 font-mono text-xs text-[#8a8984]">
            Filtreyle eşleşen haber veya makale bulunamadı.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#f0ede6]/14 font-mono text-[10px] tracking-[0.12em] text-[#8a8984] uppercase">
                  <th className="py-2 pr-3 font-medium">Tip</th>
                  <th className="py-2 pr-3 font-medium">Başlık</th>
                  <th className="py-2 pr-3 text-right font-medium">Gör.</th>
                  <th className="py-2 pr-3 text-right font-medium">Tekil</th>
                  <th className="py-2 pr-3 text-right font-medium">Derinlik</th>
                  <th className="py-2 pr-3 text-right font-medium">Ort. Süre</th>
                  <th className="py-2 text-right font-medium">Detay</th>
                </tr>
              </thead>
              <tbody>
                {filteredPosts.map((item) => {
                  const isOpen = selectedSlug === item.slug;
                  return (
                    <Fragment key={item.slug}>
                      <tr
                        className={cn(
                          'border-b border-[#f0ede6]/10 transition-colors',
                          isOpen ? 'bg-[#181a1f]/75' : 'hover:bg-[#181a1f]/40'
                        )}
                      >
                        <td className="py-3 pr-3 align-top">
                          <Badge
                            variant={
                              item.postType === 'NEWS' ? 'signal' : 'bone'
                            }
                          >
                            {item.postType ?? 'POST'}
                          </Badge>
                        </td>
                        <td className="py-3 pr-3 align-top">
                          <button
                            type="button"
                            onClick={() => handleTogglePost(item.slug)}
                            aria-expanded={isOpen}
                            className="group w-full text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ff4d00]"
                          >
                            <div className="font-display text-sm font-medium text-[#f0ede6] transition-colors group-hover:text-[#ff4d00]">
                              {item.titleTr}
                            </div>
                            <div className="mt-0.5 font-mono text-[11px] text-[#8a8984]">
                              {item.slug}
                              {item.views === 0 ? (
                                <span className="ml-2 text-[#d97706]">
                                  Henüz ziyaret yok — ilk ziyarette otomatik dolacak
                                </span>
                              ) : null}
                            </div>
                          </button>
                        </td>
                        <td className="py-3 pr-3 text-right align-top font-mono text-xs text-[#f0ede6]">
                          {formatNumber(item.views)}
                        </td>
                        <td className="py-3 pr-3 text-right align-top font-mono text-xs text-[#8a8984]">
                          {formatNumber(item.uniqueVisitors)}
                        </td>
                        <td className="py-3 pr-3 text-right align-top font-mono text-xs text-[#ff4d00]">
                          {item.views > 0 ? `%${Math.round(item.avgReadDepthPct)}` : '—'}
                        </td>
                        <td className="py-3 pr-3 text-right align-top font-mono text-xs text-[#8a8984]">
                          {item.views > 0 ? formatDuration(item.avgDurationSec) : '—'}
                        </td>
                        <td className="py-3 text-right align-top">
                          <button
                            type="button"
                            onClick={() => handleTogglePost(item.slug)}
                            aria-expanded={isOpen}
                            aria-label={`${item.titleTr} detaylarını ${isOpen ? 'kapat' : 'aç'}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#f0ede6]/16 text-[#8a8984] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
                          >
                            {isOpen ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </td>
                      </tr>

                      {isOpen ? (
                        <tr className="border-b border-[#f0ede6]/14 bg-[#0a0b0c]/40">
                          <td colSpan={7} className="p-3 sm:p-4">
                            <ContentDetailDrawer
                              detail={detailData}
                              loading={detailLoading}
                              error={detailError}
                            />
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </HardwareModule>
    </div>
  );
}
