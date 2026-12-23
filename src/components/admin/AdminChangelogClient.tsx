'use client';

import * as React from 'react';
import {
  AlertCircle,
  Check,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  deleteChangelogAction,
  saveChangelogAction,
  saveSiteNowAction,
} from '@/actions/admin';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { Input, Textarea } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { ChangelogType, SiteNowStatusMode } from '@/types/content';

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

const CHANGELOG_TYPES: ChangelogType[] = [
  'FEATURE',
  'IMPROVEMENT',
  'FIX',
  'LEARNING',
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
    version: 'v1.5.0',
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

export function AdminChangelogClient({
  initialSiteNow,
  initialChangelogs,
}: {
  initialSiteNow: AdminSiteNowRow;
  initialChangelogs: AdminChangelogRow[];
}) {
  const [siteNow, setSiteNow] = React.useState(initialSiteNow);
  const [nowPending, setNowPending] = React.useState(false);
  const [nowFeedback, setNowFeedback] = React.useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);

  const [rows, setRows] = React.useState(initialChangelogs);
  const [editing, setEditing] = React.useState<ChangelogFormState | null>(null);
  const [langTab, setLangTab] = React.useState<'tr' | 'en'>('tr');
  const [pending, setPending] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(
    null
  );

  const handleSaveNow = async (event: React.FormEvent) => {
    event.preventDefault();
    setNowPending(true);
    setNowFeedback(null);

    const res = await saveSiteNowAction({
      ...siteNow,
      progress: Number(siteNow.progress),
      readingUrl: siteNow.readingUrl.trim(),
    });
    setNowPending(false);
    if (!res.ok) {
      setNowFeedback({ kind: 'err', text: res.error ?? 'Kaydedilemedi.' });
      return;
    }
    setNowFeedback({ kind: 'ok', text: 'Şu An (SiteNow) güncellendi.' });
  };

  const handleSaveChangelog = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    setPending(true);
    setFeedback(null);

    const parsedDate = new Date(`${editing.releasedAt}T12:00:00Z`);
    if (Number.isNaN(parsedDate.getTime())) {
      setPending(false);
      setFeedback({ kind: 'err', text: 'Geçerli bir yayın tarihi seçin.' });
      return;
    }
    const isoDate = parsedDate.toISOString();
    const res = await saveChangelogAction({
      ...(editing.id ? { id: editing.id } : {}),
      version: editing.version.trim(),
      titleTr: editing.titleTr,
      titleEn: editing.titleEn,
      summaryTr: editing.summaryTr,
      summaryEn: editing.summaryEn,
      detailsTr: editing.detailsTr || null,
      detailsEn: editing.detailsEn || null,
      type: editing.type,
      tags: editing.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      published: editing.published,
      releasedAt: isoDate,
    });
    setPending(false);
    if (!res.ok) {
      setFeedback({ kind: 'err', text: res.error ?? 'Kaydedilemedi.' });
      return;
    }
    setFeedback({ kind: 'ok', text: 'Günlük kaydı kaydedildi.' });
    window.location.reload();
  };

  const handleDelete = async (id: string) => {
    const res = await deleteChangelogAction(id);
    if (!res.ok) {
      setFeedback({ kind: 'err', text: res.error ?? 'Silinemedi.' });
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== id));
    setConfirmDeleteId(null);
    setFeedback({ kind: 'ok', text: 'Günlük kaydı silindi.' });
  };

  return (
    <div className="space-y-10">
      <header className="border-b border-[#f0ede6]/12 pb-5">
        <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
          {'ADMIN // ŞU AN & GELİŞİM GÜNLÜĞÜ'}
        </p>
        <h1 className="font-display mt-1 text-2xl font-semibold text-[#f0ede6] sm:text-3xl">
          Günlük ve Aktif Odak
        </h1>
      </header>

      {/* Top Section: SiteNow Management */}
      <HardwareModule tone="chassis" className="p-5 sm:p-6">
        <form onSubmit={(e) => void handleSaveNow(e)} className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0ede6]/12 pb-3">
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
                {'01 // SITENOW (ŞU AN)'}
              </p>
              <h2 className="font-display text-lg font-semibold text-[#f0ede6]">
                Aktif Durum & Odak Kartı
              </h2>
            </div>
            <select
              value={siteNow.statusMode}
              onChange={(e) =>
                setSiteNow({
                  ...siteNow,
                  statusMode: e.target.value as SiteNowStatusMode,
                })
              }
              aria-label="Status mode"
              className="h-9 rounded-[2px] border border-[#f0ede6]/18 bg-[#0a0b0c] px-3 font-mono text-xs text-[#f0ede6]"
            >
              <option value="auto">auto (İstanbul saatine göre)</option>
              <option value="available">available (Müsait)</option>
              <option value="coding">coding (Kodluyor)</option>
              <option value="afk">afk</option>
            </select>
          </div>

          {nowFeedback ? (
            <div
              role="status"
              className={cn(
                'flex items-center gap-2 rounded-[2px] border px-4 py-2 font-mono text-xs',
                nowFeedback.kind === 'ok'
                  ? 'border-[#22c55e]/50 bg-[#22c55e]/10 text-[#86efac]'
                  : 'border-[#ff4d00]/60 bg-[#ff4d00]/10 text-[#ff4d00]'
              )}
            >
              {nowFeedback.kind === 'ok' ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5" />
              )}
              <span>{nowFeedback.text}</span>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1">
              <span className="font-mono text-[10px] text-[#8a8984] uppercase">Aktif Proje (TR)</span>
              <Input
                required
                value={siteNow.activeProjectTr}
                onChange={(e) =>
                  setSiteNow({ ...siteNow, activeProjectTr: e.target.value })
                }
              />
            </label>
            <label className="space-y-1">
              <span className="font-mono text-[10px] text-[#8a8984] uppercase">Aktif Proje (EN)</span>
              <Input
                value={siteNow.activeProjectEn}
                onChange={(e) =>
                  setSiteNow({ ...siteNow, activeProjectEn: e.target.value })
                }
              />
            </label>
            <label className="space-y-1">
              <span className="font-mono text-[10px] text-[#8a8984] uppercase">Proje Slug</span>
              <Input
                required
                value={siteNow.activeProjectSlug}
                onChange={(e) =>
                  setSiteNow({ ...siteNow, activeProjectSlug: e.target.value })
                }
              />
            </label>
            <label className="space-y-1 sm:col-span-2 lg:col-span-3">
              <span className="flex justify-between font-mono text-[10px] text-[#8a8984] uppercase">
                <span>İlerleme (%)</span>
                <span className="text-[#ff4d00]">{`${siteNow.progress}%`}</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={siteNow.progress}
                onChange={(e) =>
                  setSiteNow({ ...siteNow, progress: Number(e.target.value) })
                }
                className="w-full accent-[#ff4d00]"
              />
            </label>
            <label className="space-y-1 sm:col-span-1 lg:col-span-2">
              <span className="font-mono text-[10px] text-[#8a8984] uppercase">Açıklama (TR)</span>
              <Textarea
                rows={2}
                required
                value={siteNow.activeProjectDescTr}
                onChange={(e) =>
                  setSiteNow({ ...siteNow, activeProjectDescTr: e.target.value })
                }
              />
            </label>
            <label className="space-y-1">
              <span className="font-mono text-[10px] text-[#8a8984] uppercase">Açıklama (EN)</span>
              <Textarea
                rows={2}
                value={siteNow.activeProjectDescEn}
                onChange={(e) =>
                  setSiteNow({ ...siteNow, activeProjectDescEn: e.target.value })
                }
              />
            </label>

            <label className="space-y-1">
              <span className="font-mono text-[10px] text-[#8a8984] uppercase">Kitap / Makale Başlığı</span>
              <Input
                required
                value={siteNow.readingTitle}
                onChange={(e) =>
                  setSiteNow({ ...siteNow, readingTitle: e.target.value })
                }
              />
            </label>
            <label className="space-y-1">
              <span className="font-mono text-[10px] text-[#8a8984] uppercase">Yazar</span>
              <Input
                required
                value={siteNow.readingAuthor}
                onChange={(e) =>
                  setSiteNow({ ...siteNow, readingAuthor: e.target.value })
                }
              />
            </label>
            <label className="space-y-1">
              <span className="font-mono text-[10px] text-[#8a8984] uppercase">Resmi Bağlantı (https://)</span>
              <Input
                value={siteNow.readingUrl}
                onChange={(e) =>
                  setSiteNow({ ...siteNow, readingUrl: e.target.value })
                }
              />
            </label>

            <label className="space-y-1">
              <span className="font-mono text-[10px] text-[#8a8984] uppercase">Odak Teknoloji</span>
              <Input
                required
                value={siteNow.learningTech}
                onChange={(e) =>
                  setSiteNow({ ...siteNow, learningTech: e.target.value })
                }
              />
            </label>
            <label className="space-y-1">
              <span className="font-mono text-[10px] text-[#8a8984] uppercase">Odak Notu (TR)</span>
              <Input
                required
                value={siteNow.learningNoteTr}
                onChange={(e) =>
                  setSiteNow({ ...siteNow, learningNoteTr: e.target.value })
                }
              />
            </label>
            <label className="space-y-1">
              <span className="font-mono text-[10px] text-[#8a8984] uppercase">Odak Notu (EN)</span>
              <Input
                value={siteNow.learningNoteEn}
                onChange={(e) =>
                  setSiteNow({ ...siteNow, learningNoteEn: e.target.value })
                }
              />
            </label>

            <label className="space-y-1 sm:col-span-2 lg:col-span-2">
              <span className="font-mono text-[10px] text-[#8a8984] uppercase">Durum Notu (TR)</span>
              <Input
                required
                value={siteNow.statusNoteTr}
                onChange={(e) =>
                  setSiteNow({ ...siteNow, statusNoteTr: e.target.value })
                }
              />
            </label>
            <label className="space-y-1">
              <span className="font-mono text-[10px] text-[#8a8984] uppercase">Durum Notu (EN)</span>
              <Input
                value={siteNow.statusNoteEn}
                onChange={(e) =>
                  setSiteNow({ ...siteNow, statusNoteEn: e.target.value })
                }
              />
            </label>
          </div>

          <div className="flex justify-end border-t border-[#f0ede6]/12 pt-4">
            <Button type="submit" variant="primary" size="sm" disabled={nowPending}>
              {nowPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>Şu An Bilgisini Kaydet</span>
            </Button>
          </div>
        </form>
      </HardwareModule>

      {/* Bottom Section: Changelog CRUD */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-[#f0ede6]">
            Sürüm Kayıtları ({rows.length})
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setEditing(emptyChangelogForm());
              setLangTab('tr');
              setFeedback(null);
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Yeni Kayıt</span>
          </Button>
        </div>

        {feedback ? (
          <div
            role="status"
            className={cn(
              'flex items-center gap-2 rounded-[2px] border px-4 py-2 font-mono text-xs',
              feedback.kind === 'ok'
                ? 'border-[#22c55e]/50 bg-[#22c55e]/10 text-[#86efac]'
                : 'border-[#ff4d00]/60 bg-[#ff4d00]/10 text-[#ff4d00]'
            )}
          >
            <span>{feedback.text}</span>
          </div>
        ) : null}

        {editing ? (
          <HardwareModule tone="chassis" className="p-5">
            <form onSubmit={(e) => void handleSaveChangelog(e)} className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#f0ede6]/12 pb-3">
                <div className="inline-flex rounded-[2px] border border-[#f0ede6]/16 bg-[#0a0b0c] p-0.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setLangTab('tr')}
                    className={cn(
                      'rounded-[1px] px-3 py-1 uppercase',
                      langTab === 'tr' ? 'bg-[#ff4d00] font-semibold text-[#0a0b0c]' : 'text-[#8a8984]'
                    )}
                  >
                    TR
                  </button>
                  <button
                    type="button"
                    onClick={() => setLangTab('en')}
                    className={cn(
                      'rounded-[1px] px-3 py-1 uppercase',
                      langTab === 'en' ? 'bg-[#ff4d00] font-semibold text-[#0a0b0c]' : 'text-[#8a8984]'
                    )}
                  >
                    EN
                  </button>
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)}>
                  İptal
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <Input
                  required
                  placeholder="v1.5.0"
                  value={editing.version}
                  onChange={(e) => setEditing({ ...editing, version: e.target.value })}
                />
                <select
                  value={editing.type}
                  onChange={(e) =>
                    setEditing({ ...editing, type: e.target.value as ChangelogType })
                  }
                  className="h-10 rounded-[2px] border border-[#f0ede6]/18 bg-[#0a0b0c] px-3 font-mono text-xs text-[#f0ede6]"
                >
                  {CHANGELOG_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <Input
                  type="date"
                  required
                  value={editing.releasedAt}
                  onChange={(e) => setEditing({ ...editing, releasedAt: e.target.value })}
                />
                <Input
                  placeholder="etiket1, etiket2"
                  value={editing.tags}
                  onChange={(e) => setEditing({ ...editing, tags: e.target.value })}
                />
              </div>

              {langTab === 'tr' ? (
                <div className="space-y-3">
                  <Input
                    required
                    placeholder="Başlık (TR)"
                    value={editing.titleTr}
                    onChange={(e) => setEditing({ ...editing, titleTr: e.target.value })}
                  />
                  <Textarea
                    required
                    rows={2}
                    placeholder="Özet (TR)"
                    value={editing.summaryTr}
                    onChange={(e) => setEditing({ ...editing, summaryTr: e.target.value })}
                  />
                  <Textarea
                    rows={3}
                    placeholder="Detay notlar (TR, opsiyonel)"
                    value={editing.detailsTr}
                    onChange={(e) => setEditing({ ...editing, detailsTr: e.target.value })}
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  <Input
                    placeholder="Title (EN — empty falls back to TR)"
                    value={editing.titleEn}
                    onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
                  />
                  <Textarea
                    rows={2}
                    placeholder="Summary (EN)"
                    value={editing.summaryEn}
                    onChange={(e) => setEditing({ ...editing, summaryEn: e.target.value })}
                  />
                  <Textarea
                    rows={3}
                    placeholder="Details (EN, optional)"
                    value={editing.detailsEn}
                    onChange={(e) => setEditing({ ...editing, detailsEn: e.target.value })}
                  />
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-[#f0ede6]">
                  <input
                    type="checkbox"
                    checked={editing.published}
                    onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                    className="accent-[#ff4d00]"
                  />
                  <span>Yayında</span>
                </label>
                <Button type="submit" variant="primary" size="sm" disabled={pending}>
                  {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  <span>Kaydet</span>
                </Button>
              </div>
            </form>
          </HardwareModule>
        ) : null}

        <div className="divide-y divide-[#f0ede6]/10 rounded-[2px] border border-[#f0ede6]/12 bg-[#0e1013]">
          {rows.map((row) => (
            <div key={row.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-medium text-[#ff4d00]">
                    {row.version}
                  </span>
                  <Badge variant={row.type === 'FEATURE' ? 'signal' : 'default'}>
                    {row.type}
                  </Badge>
                  {!row.published ? <Badge variant="outline">TASLAK</Badge> : null}
                </div>
                <p className="font-display text-sm font-medium text-[#f0ede6]">
                  {row.titleTr}
                </p>
                <p className="text-xs text-[#8a8984]">{row.summaryTr}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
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
                  aria-label={`${row.version} düzenle`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#f0ede6]/16 text-[#f0ede6] hover:border-[#ff4d00] hover:text-[#ff4d00]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                {confirmDeleteId === row.id ? (
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => void handleDelete(row.id)}
                  >
                    Onayla
                  </Button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(row.id)}
                    aria-label={`${row.version} sil`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#f0ede6]/16 text-[#8a8984] hover:border-[#ff4d00] hover:text-[#ff4d00]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
