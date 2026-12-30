'use client';

import * as React from 'react';
import {
  BookOpen,
  ChevronDown,
  Eye,
  EyeOff,
  Film,
  History,
  Languages,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  deleteChangelogAction,
  saveChangelogAction,
  saveCompactNowAction,
  saveSiteNowAction,
} from '@/actions/admin';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import { HardwareModule } from '@/components/ui/hardware-module';
import { Input, Textarea } from '@/components/ui/input';
import { formatDate } from '@/lib/utils';
import type { ChangelogType, SiteNowStatusMode } from '@/types/content';
import { AdminConfirmDialog } from './AdminConfirmDialog';
import { AdminToast, type AdminToastState } from './AdminToast';

export interface AdminCompactNowRow {
  showNowWidget: boolean;
  nowLocationTr: string;
  nowLocationEn: string;
  nowFocusTr: string;
  nowFocusEn: string;
  nowEnergyTr: string;
  nowEnergyEn: string;
  nowGameTr: string;
  nowGameEn: string;
}

export interface AdminSiteNowRow {
  activeProjectTr: string;
  activeProjectEn: string;
  activeProjectSlug: string;
  activeProjectDescTr: string;
  activeProjectDescEn: string;
  progress: number;
  readingTitle: string;
  readingAuthor: string;
  readingUrl: string;
  movieTitle: string;
  movieDirectorYear: string;
  languageName: string;
  languageNote: string;
  learningTech: string;
  learningNoteTr: string;
  learningNoteEn: string;
  statusNoteTr: string;
  statusNoteEn: string;
  statusMode: SiteNowStatusMode;
}

export interface AdminChangelogRow {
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

const CHANGELOG_TYPES: Array<{ value: ChangelogType; label: string }> = [
  { value: 'FEATURE', label: 'Özellik' },
  { value: 'IMPROVEMENT', label: 'İyileştirme' },
  { value: 'FIX', label: 'Düzeltme' },
  { value: 'LEARNING', label: 'Öğrenim' },
];

const STATUS_MODES: Array<{ value: SiteNowStatusMode; label: string }> = [
  { value: 'auto', label: 'Otomatik (Türkiye saati · GMT+3)' },
  { value: 'coding', label: 'Kodluyor' },
  { value: 'available', label: 'Müsait' },
  { value: 'afk', label: 'AFK' },
];

interface ChangelogFormState {
  id?: string;
  version: string;
  titleTr: string;
  titleEn: string;
  summaryTr: string;
  summaryEn: string;
  detailsTr: string;
  detailsEn: string;
  type: ChangelogType;
  tags: string;
  published: boolean;
  releasedAt: string;
}

function emptyChangelogForm(): ChangelogFormState {
  return {
    version: 'v1.6.0',
    titleTr: '',
    titleEn: '',
    summaryTr: '',
    summaryEn: '',
    detailsTr: '',
    detailsEn: '',
    type: 'FEATURE',
    tags: '',
    published: true,
    releasedAt: new Date().toISOString().slice(0, 10),
  };
}

function FieldHint({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] leading-snug text-[#8a8984]">{children}</p>;
}

export function AdminChangelogClient({
  initialCompactNow,
  initialSiteNow,
  initialChangelogs,
}: {
  initialCompactNow: AdminCompactNowRow;
  initialSiteNow: AdminSiteNowRow;
  initialChangelogs: AdminChangelogRow[];
}) {
  const [compactNow, setCompactNow] = React.useState(initialCompactNow);
  const [savingCompact, setSavingCompact] = React.useState(false);

  const [siteNow, setSiteNow] = React.useState(initialSiteNow);
  const [savingNow, setSavingNow] = React.useState(false);

  const [entries, setEntries] = React.useState(initialChangelogs);
  const [form, setForm] = React.useState<ChangelogFormState | null>(null);
  const [savingLog, setSavingLog] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] =
    React.useState<AdminChangelogRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [toast, setToast] = React.useState<AdminToastState | null>(null);

  const handleSaveCompactNow = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCompact(true);
    try {
      const res = await saveCompactNowAction(compactNow);
      if (!res.ok) {
        setToast({
          kind: 'err',
          text: res.error ?? 'Kompakt Şu An şeridi kaydedilemedi.',
        });
        return;
      }
      setToast({
        kind: 'ok',
        text: 'Kompakt Şu An şeridi kaydedildi ve sitede güncellendi.',
      });
    } catch {
      setToast({ kind: 'err', text: 'Kompakt Şu An şeridi kaydedilemedi.' });
    } finally {
      setSavingCompact(false);
    }
  };

  const handleSaveNow = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNow(true);
    try {
      const res = await saveSiteNowAction({
        ...siteNow,
        progress: Number(siteNow.progress),
      });
      if (!res.ok) {
        setToast({
          kind: 'err',
          text: res.error ?? 'Now durumu kaydedilemedi.',
        });
        return;
      }
      setToast({
        kind: 'ok',
        text: 'Now durumu kaydedildi ve sitede güncellendi.',
      });
    } catch {
      setToast({ kind: 'err', text: 'Now durumu kaydedilemedi.' });
    } finally {
      setSavingNow(false);
    }
  };

  const handleSaveChangelog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSavingLog(true);

    const isoDate = new Date(`${form.releasedAt}T12:00:00Z`).toISOString();
    const payload = {
      ...(form.id ? { id: form.id } : {}),
      version: form.version,
      titleTr: form.titleTr,
      titleEn: form.titleEn,
      summaryTr: form.summaryTr,
      summaryEn: form.summaryEn,
      detailsTr: form.detailsTr || null,
      detailsEn: form.detailsEn || null,
      type: form.type,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      published: form.published,
      releasedAt: isoDate,
    };

    try {
      const res = await saveChangelogAction(payload);
      if (!res.ok || !res.data) {
        setToast({
          kind: 'err',
          text: res.error ?? 'Günlük kaydı kaydedilemedi.',
        });
        return;
      }

      const nextRow: AdminChangelogRow = {
        id: res.data.id,
        version: payload.version.trim(),
        titleTr: payload.titleTr.trim(),
        titleEn: (payload.titleEn || payload.titleTr).trim(),
        summaryTr: payload.summaryTr.trim(),
        summaryEn: (payload.summaryEn || payload.summaryTr).trim(),
        detailsTr: payload.detailsTr,
        detailsEn: payload.detailsEn || payload.detailsTr,
        type: payload.type,
        tags: payload.tags,
        published: payload.published,
        releasedAt: isoDate,
      };

      setEntries((prev) => {
        const exists = prev.some((item) => item.id === nextRow.id);
        const updated = exists
          ? prev.map((item) => (item.id === nextRow.id ? nextRow : item))
          : [nextRow, ...prev];
        return [...updated].sort(
          (a, b) =>
            new Date(b.releasedAt).getTime() - new Date(a.releasedAt).getTime()
        );
      });
      setForm(null);
      setToast({
        kind: 'ok',
        text: 'Günlük kaydı kaydedildi ve sitede güncellendi.',
      });
    } catch {
      setToast({ kind: 'err', text: 'Günlük kaydı kaydedilemedi.' });
    } finally {
      setSavingLog(false);
    }
  };

  const handleTogglePublished = async (row: AdminChangelogRow) => {
    setBusyId(row.id);
    const nextPublished = !row.published;
    try {
      const res = await saveChangelogAction({
        id: row.id,
        version: row.version,
        titleTr: row.titleTr,
        titleEn: row.titleEn,
        summaryTr: row.summaryTr,
        summaryEn: row.summaryEn,
        detailsTr: row.detailsTr,
        detailsEn: row.detailsEn,
        type: row.type,
        tags: row.tags,
        published: nextPublished,
        releasedAt: row.releasedAt,
      });
      if (!res.ok) {
        setToast({
          kind: 'err',
          text: res.error ?? 'Yayın durumu güncellenemedi.',
        });
        return;
      }
      setEntries((prev) =>
        prev.map((item) =>
          item.id === row.id ? { ...item, published: nextPublished } : item
        )
      );
      setToast({
        kind: 'ok',
        text: nextPublished
          ? 'Günlük kaydı yayınlandı.'
          : 'Günlük kaydı taslağa alındı.',
      });
    } catch {
      setToast({ kind: 'err', text: 'Yayın durumu güncellenemedi.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteChangelogAction(deleteTarget.id);
      if (!res.ok) {
        setToast({
          kind: 'err',
          text: res.error ?? 'Günlük kaydı silinemedi.',
        });
        return;
      }
      setEntries((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      if (form?.id === deleteTarget.id) setForm(null);
      setDeleteTarget(null);
      setToast({ kind: 'ok', text: 'Günlük kaydı silindi.' });
    } catch {
      setToast({ kind: 'err', text: 'Günlük kaydı silinemedi.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* 0. Compact Hero-Bottom "Now / Status" Strip */}
      <section className="space-y-5">
        <header className="border-b border-[#f0ede6]/12 pb-5">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
            {'DURUM / NOW // HERO ALTI ŞERİDİ'}
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-[#f0ede6] sm:text-3xl">
            Kompakt “Şu An” Şeridi
          </h1>
          <p className="mt-1 text-xs text-[#8a8984]">
            Ana sayfada Hero bölümünün hemen altında tek şerit halinde görünen
            canlı durum bilgisini düzenleyin veya tamamen gizleyin.
          </p>
        </header>

        <form onSubmit={handleSaveCompactNow}>
          <HardwareModule tone="chassis" className="space-y-5 p-6">
            <label className="inline-flex cursor-pointer items-center gap-2.5 font-mono text-xs text-[#f0ede6]">
              <input
                type="checkbox"
                checked={compactNow.showNowWidget}
                onChange={(e) =>
                  setCompactNow({
                    ...compactNow,
                    showNowWidget: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#ff4d00]"
              />
              <span>
                Hero altında kompakt “Şu An” şeridini göster{' '}
                <code className="text-[#8a8984]">(showNowWidget)</code>
              </span>
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="compact-location-tr"
                  className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                >
                  Konum (TR) *
                </label>
                <Input
                  id="compact-location-tr"
                  required
                  maxLength={120}
                  value={compactNow.nowLocationTr}
                  onChange={(e) =>
                    setCompactNow({
                      ...compactNow,
                      nowLocationTr: e.target.value,
                    })
                  }
                  placeholder="Sakarya / Karasu"
                />
                <FieldHint>
                  Yalnızca il/ilçe girin; açık adres veya anlık konum
                  paylaşmayın.
                </FieldHint>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="compact-focus-tr"
                  className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                >
                  Aktif Odak / Çalışılan Şey (TR) *
                </label>
                <Input
                  id="compact-focus-tr"
                  required
                  maxLength={120}
                  value={compactNow.nowFocusTr}
                  onChange={(e) =>
                    setCompactNow({ ...compactNow, nowFocusTr: e.target.value })
                  }
                  placeholder="SentinelMQ & DGS hazırlığı"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="compact-energy-tr"
                  className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                >
                  Enerji Kaynağı (TR) *
                </label>
                <Input
                  id="compact-energy-tr"
                  required
                  maxLength={120}
                  value={compactNow.nowEnergyTr}
                  onChange={(e) =>
                    setCompactNow({
                      ...compactNow,
                      nowEnergyTr: e.target.value,
                    })
                  }
                  placeholder="Filtre kahve"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="compact-game-tr"
                  className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                >
                  Son Oynanan Oyun / Hobi (TR) *
                </label>
                <Input
                  id="compact-game-tr"
                  required
                  maxLength={120}
                  value={compactNow.nowGameTr}
                  onChange={(e) =>
                    setCompactNow({ ...compactNow, nowGameTr: e.target.value })
                  }
                  placeholder="Project Zomboid / CS2"
                />
              </div>
            </div>

            <details className="rounded-[2px] border border-[#f0ede6]/12 bg-[#0a0b0c]/70">
              <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2 font-mono text-[10px] tracking-[0.12em] text-[#8a8984] uppercase hover:text-[#f0ede6]">
                <span>İngilizce (EN) Alanlar (boşsa TR kullanılır)</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </summary>
              <div className="grid gap-3 border-t border-[#f0ede6]/10 p-4 sm:grid-cols-2">
                <Input
                  aria-label="Location EN"
                  maxLength={120}
                  value={compactNow.nowLocationEn}
                  onChange={(e) =>
                    setCompactNow({
                      ...compactNow,
                      nowLocationEn: e.target.value,
                    })
                  }
                  placeholder="Location (EN, optional)"
                />
                <Input
                  aria-label="Focus EN"
                  maxLength={120}
                  value={compactNow.nowFocusEn}
                  onChange={(e) =>
                    setCompactNow({ ...compactNow, nowFocusEn: e.target.value })
                  }
                  placeholder="Active focus (EN, optional)"
                />
                <Input
                  aria-label="Energy EN"
                  maxLength={120}
                  value={compactNow.nowEnergyEn}
                  onChange={(e) =>
                    setCompactNow({
                      ...compactNow,
                      nowEnergyEn: e.target.value,
                    })
                  }
                  placeholder="Fuel / energy (EN, optional)"
                />
                <Input
                  aria-label="Game EN"
                  maxLength={120}
                  value={compactNow.nowGameEn}
                  onChange={(e) =>
                    setCompactNow({ ...compactNow, nowGameEn: e.target.value })
                  }
                  placeholder="Last played game (EN, optional)"
                />
              </div>
            </details>

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={savingCompact}
              >
                {savingCompact ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : null}
                <span>Şeridi Kaydet</span>
              </Button>
            </div>
          </HardwareModule>
        </form>
      </section>

      {/* 1. Now — 3 Simple Cards */}
      <section className="space-y-5">
        <header className="border-b border-[#f0ede6]/12 pb-5">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
            {'İÇERİK // NOW & GÜNLÜK'}
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold text-[#f0ede6]">
            Şu An (Now) Kartları
          </h2>
          <p className="mt-1 text-xs text-[#8a8984]">
            Ana sayfa ve /gunluk ekranında 3 sade kart halinde görünen güncel
            okuma, film ve dil bilgilerinizi düzenleyin.
          </p>
        </header>

        <form onSubmit={handleSaveNow} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-3">
            {/* Card 1: Book */}
            <HardwareModule tone="chassis" className="flex flex-col gap-4 p-5">
              <div className="space-y-1 border-b border-[#f0ede6]/10 pb-3">
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Şu an okuduğum kitap</span>
                </p>
                <p className="truncate font-display text-sm font-semibold text-[#f0ede6]">
                  {siteNow.readingTitle || 'Önizleme: Kitap adı'}
                </p>
                <p className="truncate font-mono text-[10px] text-[#8a8984]">
                  {siteNow.readingAuthor || 'Yazar adı'}
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label
                    htmlFor="now-book-title"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Kitap Adı *
                  </label>
                  <Input
                    id="now-book-title"
                    required
                    value={siteNow.readingTitle}
                    onChange={(e) =>
                      setSiteNow({ ...siteNow, readingTitle: e.target.value })
                    }
                    placeholder="Örn: Designing Data-Intensive Applications"
                  />
                  <FieldHint>Sitede kartın ana başlığı olarak görünür.</FieldHint>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="now-book-author"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Yazar *
                  </label>
                  <Input
                    id="now-book-author"
                    required
                    value={siteNow.readingAuthor}
                    onChange={(e) =>
                      setSiteNow({ ...siteNow, readingAuthor: e.target.value })
                    }
                    placeholder="Örn: Martin Kleppmann"
                  />
                  <FieldHint>Kitap başlığının hemen altında listelenir.</FieldHint>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="now-book-url"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Resmi Link (İsteğe bağlı)
                  </label>
                  <Input
                    id="now-book-url"
                    value={siteNow.readingUrl}
                    onChange={(e) =>
                      setSiteNow({ ...siteNow, readingUrl: e.target.value })
                    }
                    placeholder="https://dataintensive.net/"
                  />
                  <FieldHint>
                    Yalnızca https:// resmi kaynak bağlantısı (isteğe bağlı).
                  </FieldHint>
                </div>
              </div>
            </HardwareModule>

            {/* Card 2: Movie */}
            <HardwareModule tone="chassis" className="flex flex-col gap-4 p-5">
              <div className="space-y-1 border-b border-[#f0ede6]/10 pb-3">
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
                  <Film className="h-3.5 w-3.5" />
                  <span>Yeni izlediğim film</span>
                </p>
                <p className="truncate font-display text-sm font-semibold text-[#f0ede6]">
                  {siteNow.movieTitle || 'Önizleme: Film adı'}
                </p>
                <p className="truncate font-mono text-[10px] text-[#8a8984]">
                  {siteNow.movieDirectorYear || 'Yönetmen, yıl'}
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label
                    htmlFor="now-movie-title"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Film Adı
                  </label>
                  <Input
                    id="now-movie-title"
                    value={siteNow.movieTitle}
                    onChange={(e) =>
                      setSiteNow({ ...siteNow, movieTitle: e.target.value })
                    }
                    placeholder="Örn: Heat"
                  />
                  <FieldHint>
                    5846 FSEK uyumu gereği yalnızca düz metin eser adı
                    gösterilir.
                  </FieldHint>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="now-movie-meta"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Yönetmen / Yıl (İsteğe bağlı)
                  </label>
                  <Input
                    id="now-movie-meta"
                    value={siteNow.movieDirectorYear}
                    onChange={(e) =>
                      setSiteNow({
                        ...siteNow,
                        movieDirectorYear: e.target.value,
                      })
                    }
                    placeholder="Örn: Michael Mann, 1995"
                  />
                  <FieldHint>
                    Film adının altında küçük teknik etiket olarak yer alır.
                  </FieldHint>
                </div>
              </div>
            </HardwareModule>

            {/* Card 3: Language */}
            <HardwareModule tone="chassis" className="flex flex-col gap-4 p-5">
              <div className="space-y-1 border-b border-[#f0ede6]/10 pb-3">
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
                  <Languages className="h-3.5 w-3.5" />
                  <span>Öğrenmekte olduğum dil</span>
                </p>
                <p className="truncate font-display text-sm font-semibold text-[#f0ede6]">
                  {siteNow.languageName || 'Önizleme: Dil / Seviye'}
                </p>
                <p className="truncate font-mono text-[10px] text-[#8a8984]">
                  {siteNow.languageNote || 'Kısa çalışma notu'}
                </p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label
                    htmlFor="now-lang-name"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Dil ve Seviye
                  </label>
                  <Input
                    id="now-lang-name"
                    value={siteNow.languageName}
                    onChange={(e) =>
                      setSiteNow({ ...siteNow, languageName: e.target.value })
                    }
                    placeholder="Örn: Almanca (A2)"
                  />
                  <FieldHint>
                    Üçüncü Now kartının ana başlığı olarak yayınlanır.
                  </FieldHint>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="now-lang-note"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Kısa Not (İsteğe bağlı)
                  </label>
                  <Textarea
                    id="now-lang-note"
                    rows={3}
                    value={siteNow.languageNote}
                    onChange={(e) =>
                      setSiteNow({ ...siteNow, languageNote: e.target.value })
                    }
                    placeholder="Örn: Günlük 20 dk teknik metin ve dinleme pratiği."
                  />
                  <FieldHint>
                    Haftalık çalışma rutini veya hedeflenen seviye açıklaması.
                  </FieldHint>
                </div>
              </div>
            </HardwareModule>
          </div>

          {/* Closed-by-default Advanced Settings: Active Project & Status Strip */}
          <details className="group rounded-[2px] border border-[#f0ede6]/14 bg-[#0a0b0c]/80">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-[#f0ede6] uppercase transition-colors hover:text-[#ff4d00]">
              <span>Gelişmiş Ayarlar: Aktif Proje & Durum Şeridi</span>
              <ChevronDown className="h-4 w-4 text-[#8a8984] transition-transform group-open:rotate-180" />
            </summary>

            <div className="space-y-4 border-t border-[#f0ede6]/10 p-4 sm:p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="now-proj-tr"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Aktif Proje (TR)
                  </label>
                  <Input
                    id="now-proj-tr"
                    required
                    value={siteNow.activeProjectTr}
                    onChange={(e) =>
                      setSiteNow({ ...siteNow, activeProjectTr: e.target.value })
                    }
                  />
                  <FieldHint>Üstteki ilerleme modülünün başlığı.</FieldHint>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="now-proj-en"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Aktif Proje (EN)
                  </label>
                  <Input
                    id="now-proj-en"
                    value={siteNow.activeProjectEn}
                    onChange={(e) =>
                      setSiteNow({ ...siteNow, activeProjectEn: e.target.value })
                    }
                    placeholder="Boşsa TR kullanılır"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="now-proj-slug"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Proje Slug Bağlantısı
                  </label>
                  <Input
                    id="now-proj-slug"
                    required
                    value={siteNow.activeProjectSlug}
                    onChange={(e) =>
                      setSiteNow({
                        ...siteNow,
                        activeProjectSlug: e.target.value,
                      })
                    }
                    placeholder="kuzeypulse"
                  />
                  <FieldHint>
                    “Projeyi incele” bağlantısının açacağı /projeler/slug yolu.
                  </FieldHint>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="now-status-mode"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Footer Durum Modu
                  </label>
                  <select
                    id="now-status-mode"
                    value={siteNow.statusMode}
                    onChange={(e) =>
                      setSiteNow({
                        ...siteNow,
                        statusMode: e.target.value as SiteNowStatusMode,
                      })
                    }
                    className="h-10 w-full rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] px-3 text-sm text-[#f0ede6] focus:border-[#ff4d00] focus:outline-none"
                  >
                    {STATUS_MODES.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="now-progress"
                  className="font-mono text-[10px] text-[#8a8984] uppercase"
                >
                  {`Aktif Proje İlerleme: ${siteNow.progress}%`}
                </label>
                <input
                  id="now-progress"
                  type="range"
                  min={0}
                  max={100}
                  value={siteNow.progress}
                  onChange={(e) =>
                    setSiteNow({
                      ...siteNow,
                      progress: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#ff4d00]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Textarea
                  aria-label="Aktif proje açıklama Türkçe"
                  rows={2}
                  required
                  value={siteNow.activeProjectDescTr}
                  onChange={(e) =>
                    setSiteNow({
                      ...siteNow,
                      activeProjectDescTr: e.target.value,
                    })
                  }
                  placeholder="Aktif proje kısa açıklama (TR)"
                />
                <Textarea
                  aria-label="Aktif proje açıklama İngilizce"
                  rows={2}
                  value={siteNow.activeProjectDescEn}
                  onChange={(e) =>
                    setSiteNow({
                      ...siteNow,
                      activeProjectDescEn: e.target.value,
                    })
                  }
                  placeholder="Active project description (EN, optional)"
                />
                <Input
                  aria-label="Odak teknoloji"
                  required
                  value={siteNow.learningTech}
                  onChange={(e) =>
                    setSiteNow({ ...siteNow, learningTech: e.target.value })
                  }
                  placeholder="Odak Teknoloji (örn: WebGL / GLSL)"
                />
                <Input
                  aria-label="Durum notu Türkçe"
                  required
                  value={siteNow.statusNoteTr}
                  onChange={(e) =>
                    setSiteNow({ ...siteNow, statusNoteTr: e.target.value })
                  }
                  placeholder="Durum notu (TR)"
                />
                <Textarea
                  aria-label="Teknoloji notu Türkçe"
                  rows={2}
                  required
                  value={siteNow.learningNoteTr}
                  onChange={(e) =>
                    setSiteNow({ ...siteNow, learningNoteTr: e.target.value })
                  }
                  placeholder="Odak teknoloji notu (TR)"
                />
                <Textarea
                  aria-label="Teknoloji notu İngilizce"
                  rows={2}
                  value={siteNow.learningNoteEn}
                  onChange={(e) =>
                    setSiteNow({ ...siteNow, learningNoteEn: e.target.value })
                  }
                  placeholder="Focus tech note (EN, optional)"
                />
                <Input
                  aria-label="Durum notu İngilizce"
                  value={siteNow.statusNoteEn}
                  onChange={(e) =>
                    setSiteNow({ ...siteNow, statusNoteEn: e.target.value })
                  }
                  placeholder="Status note (EN, optional)"
                />
              </div>
            </div>
          </details>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" disabled={savingNow}>
              {savingNow ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>Now Durumunu Kaydet</span>
            </Button>
          </div>
        </form>
      </section>

      {/* 2. Changelog Management */}
      <section className="space-y-5 border-t border-[#f0ede6]/12 pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
              {'SÜRÜM // DEĞİŞİKLİK KAYITLARI'}
            </p>
            <h2 className="font-display mt-1 text-xl font-semibold text-[#f0ede6] sm:text-2xl">
              Gelişim Günlüğü ({entries.length})
            </h2>
            <p className="mt-1 text-xs text-[#8a8984]">
              /gunluk sayfasında kronolojik olarak yayınlanan sürüm ve öğrenim
              adımları.
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setForm(emptyChangelogForm())}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Yeni Kayıt</span>
          </Button>
        </div>

        {form ? (
          <HardwareModule tone="chassis" className="p-5 sm:p-6">
            <form onSubmit={handleSaveChangelog} className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#f0ede6]/12 pb-3">
                <h3 className="font-display text-base font-semibold text-[#f0ede6]">
                  {form.id ? 'Günlük Kaydını Düzenle' : 'Yeni Günlük Kaydı'}
                </h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setForm(null)}
                >
                  Vazgeç
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1">
                  <label
                    htmlFor="log-version"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Sürüm *
                  </label>
                  <Input
                    id="log-version"
                    required
                    value={form.version}
                    onChange={(e) =>
                      setForm({ ...form, version: e.target.value })
                    }
                    placeholder="Örn: v1.6.0"
                  />
                  <FieldHint>Sürüm etiketi ve bağlantı çapası.</FieldHint>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="log-type"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Tür
                  </label>
                  <select
                    id="log-type"
                    value={form.type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        type: e.target.value as ChangelogType,
                      })
                    }
                    className="h-10 w-full rounded-[2px] border border-[#f0ede6]/16 bg-[#0a0b0c] px-3 text-sm text-[#f0ede6] focus:border-[#ff4d00] focus:outline-none"
                  >
                    {CHANGELOG_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <FieldHint>Zaman çizelgesi rozet rengini belirler.</FieldHint>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="log-date"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Yayın Tarihi *
                  </label>
                  <Input
                    id="log-date"
                    type="date"
                    required
                    value={form.releasedAt}
                    onChange={(e) =>
                      setForm({ ...form, releasedAt: e.target.value })
                    }
                  />
                  <FieldHint>Sıralama bu tarihe göre yeniden eskiye yapılır.</FieldHint>
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="log-title-tr"
                  className="font-mono text-[10px] text-[#8a8984] uppercase"
                >
                  Başlık *
                </label>
                <Input
                  id="log-title-tr"
                  required
                  value={form.titleTr}
                  onChange={(e) =>
                    setForm({ ...form, titleTr: e.target.value })
                  }
                  placeholder="Örn: 3 kartlı Now bölümü ve admin UX sadeleştirmesi"
                />
                <FieldHint>Günlük satırında öne çıkan ana başlık.</FieldHint>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="log-summary-tr"
                  className="font-mono text-[10px] text-[#8a8984] uppercase"
                >
                  Kısa Özet *
                </label>
                <Textarea
                  id="log-summary-tr"
                  rows={2}
                  required
                  value={form.summaryTr}
                  onChange={(e) =>
                    setForm({ ...form, summaryTr: e.target.value })
                  }
                  placeholder="Bu sürümde değişen temel noktaları 1–2 cümleyle açıklayın."
                />
                <FieldHint>Ana sayfa ve /gunluk özetinde görünen açıklama.</FieldHint>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label
                    htmlFor="log-tags"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Etiketler
                  </label>
                  <Input
                    id="log-tags"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                    placeholder="ui, prisma, seo"
                  />
                  <FieldHint>Virgülle ayırarak girin.</FieldHint>
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#f0ede6]">
                    <input
                      type="checkbox"
                      checked={form.published}
                      onChange={(e) =>
                        setForm({ ...form, published: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#ff4d00]"
                    />
                    <span>Yayında (ziyaretçilere görünür)</span>
                  </label>
                </div>
              </div>

              <details className="group rounded-[2px] border border-[#f0ede6]/14 bg-[#0a0b0c]/80">
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-[#f0ede6] uppercase transition-colors hover:text-[#ff4d00]">
                  <span>Gelişmiş Ayarlar (Detay Notları & İngilizce)</span>
                  <ChevronDown className="h-4 w-4 text-[#8a8984] transition-transform group-open:rotate-180" />
                </summary>
                <div className="space-y-3 border-t border-[#f0ede6]/10 p-4">
                  <FieldHint>
                    Boş bırakılan İngilizce alanlar kayıt sırasında Türkçe
                    içerikten otomatik doldurulur.
                  </FieldHint>
                  <Textarea
                    aria-label="Türkçe sürüm detayları"
                    rows={3}
                    value={form.detailsTr}
                    onChange={(e) =>
                      setForm({ ...form, detailsTr: e.target.value })
                    }
                    placeholder="Ayrıntılı sürüm notları (TR, isteğe bağlı)"
                  />
                  <Input
                    aria-label="İngilizce günlük başlığı"
                    value={form.titleEn}
                    onChange={(e) =>
                      setForm({ ...form, titleEn: e.target.value })
                    }
                    placeholder="English title (optional)"
                  />
                  <Textarea
                    aria-label="İngilizce günlük özeti"
                    rows={2}
                    value={form.summaryEn}
                    onChange={(e) =>
                      setForm({ ...form, summaryEn: e.target.value })
                    }
                    placeholder="English summary (optional)"
                  />
                  <Textarea
                    aria-label="İngilizce sürüm detayları"
                    rows={3}
                    value={form.detailsEn}
                    onChange={(e) =>
                      setForm({ ...form, detailsEn: e.target.value })
                    }
                    placeholder="English release details (optional)"
                  />
                </div>
              </details>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setForm(null)}
                >
                  İptal
                </Button>
                <Button type="submit" variant="primary" disabled={savingLog}>
                  {savingLog ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
                  <span>Kaydı Kaydet</span>
                </Button>
              </div>
            </form>
          </HardwareModule>
        ) : null}

        {entries.length === 0 ? (
          <EmptyState
            code="CHANGELOG // 0"
            icon={History}
            title="Henüz günlük kaydı yok"
            description="İlk sürüm veya öğrenim kaydınızı ekleyerek /gunluk zaman çizelgesini başlatabilirsiniz."
            actionLabel="İlk Günlük Kaydını Ekle"
            onAction={() => setForm(emptyChangelogForm())}
          />
        ) : (
          <div className="divide-y divide-[#f0ede6]/12 border-y border-[#f0ede6]/12">
            {entries.map((row) => {
              const busy = busyId === row.id;
              return (
                <div
                  key={row.id}
                  className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-medium text-[#ff4d00]">
                        {row.version}
                      </span>
                      <Badge variant={row.type === 'FEATURE' ? 'signal' : 'default'}>
                        {CHANGELOG_TYPES.find((t) => t.value === row.type)
                          ?.label ?? row.type}
                      </Badge>
                      <span className="font-display text-sm font-medium text-[#f0ede6]">
                        {row.titleTr}
                      </span>
                      <Badge variant={row.published ? 'bone' : 'outline'}>
                        {row.published ? 'Yayında' : 'Taslak'}
                      </Badge>
                    </div>
                    <p className="font-mono text-[10px] text-[#8a8984]">
                      {formatDate(row.releasedAt, 'tr')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setForm({
                          id: row.id,
                          version: row.version,
                          titleTr: row.titleTr,
                          titleEn: row.titleEn,
                          summaryTr: row.summaryTr,
                          summaryEn: row.summaryEn,
                          detailsTr: row.detailsTr ?? '',
                          detailsEn: row.detailsEn ?? '',
                          type: row.type,
                          tags: row.tags.join(', '),
                          published: row.published,
                          releasedAt: row.releasedAt.slice(0, 10),
                        })
                      }
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Düzenle</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() => void handleTogglePublished(row)}
                    >
                      {row.published ? (
                        <>
                          <EyeOff className="h-3 w-3" />
                          <span>Taslağa Al</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" />
                          <span>Yayınla</span>
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => setDeleteTarget(row)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[#ff4d00]" />
                      <span>Sil</span>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Günlük kaydını silmek istediğinize emin misiniz?"
        description={
          deleteTarget
            ? `“${deleteTarget.version} — ${deleteTarget.titleTr}” kaydı kalıcı olarak silinecektir.`
            : ''
        }
        confirmLabel="Kalıcı Sil"
        cancelLabel="İptal"
        pending={deleting}
        onConfirm={handleConfirmDelete}
      />

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
