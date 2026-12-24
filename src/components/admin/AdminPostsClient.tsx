'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import {
  BookOpen,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import {
  deletePostAction,
  savePostAction,
  togglePostFlagAction,
} from '@/actions/admin';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import { HardwareModule } from '@/components/ui/hardware-module';
import { Input, Textarea } from '@/components/ui/input';
import { cn, formatDate } from '@/lib/utils';
import type { PlaygroundPresetId, PostType } from '@/types/content';
import { AdminConfirmDialog } from './AdminConfirmDialog';
import { AdminToast, type AdminToastState } from './AdminToast';

const RichTextEditor = dynamic(
  () => import('./RichTextEditor').then((mod) => mod.RichTextEditor),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[260px] items-center justify-center rounded-[2px] border border-[#f0ede6]/14 bg-[#0a0b0c] font-mono text-xs text-[#8a8984]">
        Editör yükleniyor...
      </div>
    ),
  }
);

export interface AdminPostRow {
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
  playgroundPreset: string | null;
  featured: boolean;
  published: boolean;
  publishedAt: string | null;
}

const PRESETS: Array<{ value: PlaygroundPresetId | ''; label: string }> = [
  { value: '', label: 'Simülatör yok' },
  { value: 'slo', label: 'SLO & Telemetri' },
  { value: 'queue', label: 'Skip Locked Kuyruk' },
  { value: 'sync', label: 'Delta Sync' },
  { value: 'rag', label: 'Hibrit RRF Arama' },
  { value: 'shader', label: 'GLSL Dalga' },
  { value: 'cli', label: 'CLI Dry-Run Diff' },
  { value: 'oracle', label: 'AI Ön-Doğrulama & Kota' },
  { value: 'motion', label: 'Motion Spring' },
];

interface FormState {
  id?: string;
  slug: string;
  titleTr: string;
  titleEn: string;
  excerptTr: string;
  excerptEn: string;
  contentTr: string;
  contentEn: string;
  type: PostType;
  tags: string;
  readingTimeMin: number;
  sourceName: string;
  sourceUrl: string;
  playgroundPreset: PlaygroundPresetId | '';
  featured: boolean;
  published: boolean;
}

function slugifyTr(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

function emptyForm(): FormState {
  return {
    slug: '',
    titleTr: '',
    titleEn: '',
    excerptTr: '',
    excerptEn: '',
    contentTr: '',
    contentEn: '',
    type: 'ARTICLE',
    tags: '',
    readingTimeMin: 5,
    sourceName: '',
    sourceUrl: '',
    playgroundPreset: '',
    featured: false,
    published: true,
  };
}

function rowToForm(row: AdminPostRow): FormState {
  const validPreset =
    row.playgroundPreset === 'motion' ||
    row.playgroundPreset === 'queue' ||
    row.playgroundPreset === 'sync' ||
    row.playgroundPreset === 'shader' ||
    row.playgroundPreset === 'slo' ||
    row.playgroundPreset === 'rag' ||
    row.playgroundPreset === 'cli' ||
    row.playgroundPreset === 'oracle'
      ? row.playgroundPreset
      : '';

  return {
    id: row.id,
    slug: row.slug,
    titleTr: row.titleTr,
    titleEn: row.titleEn,
    excerptTr: row.excerptTr,
    excerptEn: row.excerptEn,
    contentTr: row.contentTr,
    contentEn: row.contentEn,
    type: row.type,
    tags: row.tags.join(', '),
    readingTimeMin: row.readingTimeMin,
    sourceName: row.sourceName ?? '',
    sourceUrl: row.sourceUrl ?? '',
    playgroundPreset: validPreset,
    featured: row.featured,
    published: row.published,
  };
}

function FieldHint({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] leading-snug text-[#8a8984]">{children}</p>;
}

export function AdminPostsClient({
  initialPosts,
}: {
  initialPosts: AdminPostRow[];
}) {
  const [rows, setRows] = React.useState(initialPosts);
  const [filter, setFilter] = React.useState<'ALL' | PostType>('ALL');
  const [form, setForm] = React.useState<FormState | null>(null);
  const [slugTouched, setSlugTouched] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<AdminPostRow | null>(
    null
  );
  const [deleting, setDeleting] = React.useState(false);
  const [toast, setToast] = React.useState<AdminToastState | null>(null);

  const filtered = rows.filter(
    (row) => filter === 'ALL' || row.type === filter
  );

  const openNewForm = () => {
    setForm(emptyForm());
    setSlugTouched(false);
  };

  const openEditForm = (row: AdminPostRow) => {
    setForm(rowToForm(row));
    setSlugTouched(true);
  };

  const handleTitleChange = (value: string) => {
    setForm((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        titleTr: value,
        ...(!prev.id && !slugTouched ? { slug: slugifyTr(value) } : {}),
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);

    const payload = {
      ...(form.id ? { id: form.id } : {}),
      slug: (form.slug || slugifyTr(form.titleTr)).trim(),
      titleTr: form.titleTr,
      titleEn: form.titleEn,
      excerptTr: form.excerptTr,
      excerptEn: form.excerptEn,
      contentTr: form.contentTr,
      contentEn: form.contentEn,
      type: form.type,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      readingTimeMin: Number(form.readingTimeMin),
      sourceName: form.sourceName,
      sourceUrl: form.sourceUrl,
      playgroundPreset: form.playgroundPreset || null,
      featured: form.featured,
      published: form.published,
    };

    try {
      const res = await savePostAction(payload);
      if (!res.ok || !res.data) {
        setToast({ kind: 'err', text: res.error ?? 'Yazı kaydedilemedi.' });
        setSaving(false);
        return;
      }

      const nextRow: AdminPostRow = {
        id: res.data.id,
        slug: res.data.slug,
        titleTr: payload.titleTr.trim(),
        titleEn: (payload.titleEn || payload.titleTr).trim(),
        excerptTr: payload.excerptTr.trim(),
        excerptEn: (payload.excerptEn || payload.excerptTr).trim(),
        contentTr: payload.contentTr.trim(),
        contentEn: (payload.contentEn || payload.contentTr).trim(),
        type: payload.type,
        tags: payload.tags,
        readingTimeMin: payload.readingTimeMin,
        sourceName: payload.sourceName.trim() || null,
        sourceUrl: payload.sourceUrl.trim() || null,
        playgroundPreset: payload.playgroundPreset,
        featured: payload.featured,
        published: payload.published,
        publishedAt: payload.published
          ? rows.find((r) => r.id === res.data?.id)?.publishedAt ??
            new Date().toISOString()
          : null,
      };

      setRows((prev) => {
        const exists = prev.some((item) => item.id === nextRow.id);
        return exists
          ? prev.map((item) => (item.id === nextRow.id ? nextRow : item))
          : [nextRow, ...prev];
      });
      setForm(null);
      setToast({ kind: 'ok', text: 'Yazı kaydedildi ve sitede güncellendi.' });
    } catch {
      setToast({ kind: 'err', text: 'Yazı kaydedilemedi.' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (
    id: string,
    flag: 'published' | 'featured',
    next: boolean
  ) => {
    setBusyId(id);
    try {
      const res = await togglePostFlagAction(id, flag, next);
      if (!res.ok) {
        setToast({ kind: 'err', text: res.error ?? 'Durum güncellenemedi.' });
        return;
      }
      setRows((prev) =>
        prev.map((row) =>
          row.id === id
            ? {
                ...row,
                [flag]: next,
                ...(flag === 'published' && next && !row.publishedAt
                  ? { publishedAt: new Date().toISOString() }
                  : {}),
              }
            : row
        )
      );
      setToast({
        kind: 'ok',
        text:
          flag === 'published'
            ? next
              ? 'Yazı yayınlandı.'
              : 'Yazı taslağa alındı.'
            : next
              ? 'Yazı öne çıkarıldı.'
              : 'Yazı öne çıkarmadan kaldırıldı.',
      });
    } catch {
      setToast({ kind: 'err', text: 'Durum güncellenemedi.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deletePostAction(deleteTarget.id);
      if (!res.ok) {
        setToast({ kind: 'err', text: res.error ?? 'Yazı silinemedi.' });
        return;
      }
      setRows((prev) => prev.filter((row) => row.id !== deleteTarget.id));
      if (form?.id === deleteTarget.id) setForm(null);
      setDeleteTarget(null);
      setToast({ kind: 'ok', text: 'Yazı silindi.' });
    } catch {
      setToast({ kind: 'err', text: 'Yazı silinemedi.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f0ede6]/12 pb-5">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
            {'İÇERİK // YAZILAR & HABERLER'}
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-[#f0ede6] sm:text-3xl">
            Yazılar ({rows.length})
          </h1>
          <p className="mt-1 text-xs text-[#8a8984]">
            Teknik makaleler ve 5846 FSEK kaynak atıflı kısa haber özetlerini
            buradan yayınlayabilirsiniz.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] p-0.5 font-mono text-[10px]">
            {(
              [
                { key: 'ALL', label: 'Tümü' },
                { key: 'ARTICLE', label: 'Makale' },
                { key: 'NEWS', label: 'Haber' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={cn(
                  'rounded-[1px] px-2.5 py-1 uppercase transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ff4d00]',
                  filter === tab.key
                    ? 'bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                    : 'text-[#8a8984] hover:text-[#f0ede6]'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Button type="button" variant="primary" size="sm" onClick={openNewForm}>
            <Plus className="h-3.5 w-3.5" />
            <span>Yeni Yazı</span>
          </Button>
        </div>
      </header>

      {form ? (
        <HardwareModule tone="chassis" className="p-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ede6]/12 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#f0ede6]">
                  {form.id ? 'Yazıyı Düzenle' : 'Yeni Yazı Oluştur'}
                </h2>
                <p className="mt-0.5 text-xs text-[#8a8984]">
                  Tür seçin, Türkçe metni yazın ve yayınlayın. İngilizce çeviri
                  ve simülatör gibi ek ayarlar aşağıdadır.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setForm(null)}
              >
                Vazgeç
              </Button>
            </div>

            <div className="grid gap-5">
              <div className="space-y-1.5">
                <p className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase">
                  İçerik Türü
                </p>
                <div className="inline-flex rounded-[2px] border border-[#f0ede6]/16 bg-[#0a0b0c] p-0.5 font-mono text-[11px]">
                  {(
                    [
                      { key: 'ARTICLE', label: 'Makale (ARTICLE)' },
                      { key: 'NEWS', label: 'Haber Özeti (NEWS)' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setForm({ ...form, type: item.key })}
                      className={cn(
                        'rounded-[1px] px-3 py-1.5 transition-colors',
                        form.type === item.key
                          ? 'bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                          : 'text-[#8a8984] hover:text-[#f0ede6]'
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <FieldHint>
                  Haber özeti (NEWS) seçildiğinde FSEK m.35 uyarınca birincil
                  kaynak adı ve https:// bağlantısı zorunlu olur.
                </FieldHint>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="post-title-tr"
                  className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                >
                  Başlık *
                </label>
                <Input
                  id="post-title-tr"
                  required
                  value={form.titleTr}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Örn: PostgreSQL SKIP LOCKED ile Kuyruk Tasarımı"
                />
                <FieldHint>
                  Blog listesinde, manşet alanında ve RSS akışında görünen ana
                  başlık.
                </FieldHint>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="post-excerpt-tr"
                  className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                >
                  Kısa Özet *
                </label>
                <Textarea
                  id="post-excerpt-tr"
                  required
                  rows={2}
                  value={form.excerptTr}
                  onChange={(e) =>
                    setForm({ ...form, excerptTr: e.target.value })
                  }
                  placeholder="Yazının ana fikrini 1–2 cümleyle özetleyin..."
                />
                <FieldHint>
                  Kart önizlemelerinde ve arama motoru açıklamasında (meta
                  description) kullanılır.
                </FieldHint>
              </div>

              <div className="space-y-1.5">
                <p className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase">
                  İçerik (Görsel / Markdown Editör) *
                </p>
                <RichTextEditor
                  value={form.contentTr}
                  onChange={(md) => setForm({ ...form, contentTr: md })}
                  ariaLabel="Yazı içeriği"
                  placeholder="Ana metni buraya yazın; üst araç çubuğundan başlık, liste veya kod bloğu ekleyin..."
                />
                <FieldHint>
                  Görsel editör veya ham Markdown modu arasında geçiş yaparak
                  Shiki kod vurgulu içerik üretebilirsiniz.
                </FieldHint>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="post-tags"
                    className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                  >
                    Etiketler
                  </label>
                  <Input
                    id="post-tags"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                    placeholder="Örn: postgresql, nextjs, backend"
                  />
                  <FieldHint>
                    Virgülle ayırarak girin; /blog sayfasındaki etiket
                    filtrelerinde kullanılır.
                  </FieldHint>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="post-reading"
                    className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                  >
                    Tahmini Okuma Süresi (dk)
                  </label>
                  <Input
                    id="post-reading"
                    type="number"
                    min={1}
                    max={120}
                    value={form.readingTimeMin}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        readingTimeMin: Number(e.target.value),
                      })
                    }
                  />
                  <FieldHint>
                    Yazı başlığının yanında “5 dk” biçiminde gösterilen süre.
                  </FieldHint>
                </div>
              </div>

              {form.type === 'NEWS' ? (
                <div className="grid gap-4 rounded-[2px] border border-[#ff4d00]/55 bg-[#ff4d00]/8 p-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="post-source-name"
                      className="font-mono text-[11px] font-medium text-[#ff4d00] uppercase"
                    >
                      Kaynak Adı (FSEK Zorunlu) *
                    </label>
                    <Input
                      id="post-source-name"
                      required
                      value={form.sourceName}
                      onChange={(e) =>
                        setForm({ ...form, sourceName: e.target.value })
                      }
                      placeholder="Örn: PostgreSQL Global Development Group"
                    />
                    <FieldHint>
                      Haber kutusunda ve RSS kaynağında atıf yapılan birincil
                      yayın adı.
                    </FieldHint>
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="post-source-url"
                      className="font-mono text-[11px] font-medium text-[#ff4d00] uppercase"
                    >
                      Kaynak URL (https:// Zorunlu) *
                    </label>
                    <Input
                      id="post-source-url"
                      required
                      value={form.sourceUrl}
                      onChange={(e) =>
                        setForm({ ...form, sourceUrl: e.target.value })
                      }
                      placeholder="https://www.postgresql.org/about/news/..."
                    />
                    <FieldHint>
                      Yalnızca güvenli https:// ile başlayan orijinal duyuru
                      bağlantısı.
                    </FieldHint>
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-6 border-t border-[#f0ede6]/10 pt-4">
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

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#f0ede6]">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#ff4d00]"
                  />
                  <span>Öne çıkan (manşette öncelikli)</span>
                </label>
              </div>
            </div>

            <details className="group rounded-[2px] border border-[#f0ede6]/14 bg-[#0a0b0c]/80">
              <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-[#f0ede6] uppercase transition-colors hover:text-[#ff4d00]">
                <span>Gelişmiş Ayarlar (URL, Simülatör & İngilizce)</span>
                <ChevronDown className="h-4 w-4 text-[#8a8984] transition-transform group-open:rotate-180" />
              </summary>

              <div className="space-y-5 border-t border-[#f0ede6]/10 p-4 sm:p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="post-slug"
                      className="font-mono text-[10px] text-[#8a8984] uppercase"
                    >
                      URL Kısa Adı (Slug)
                    </label>
                    <Input
                      id="post-slug"
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setForm({ ...form, slug: e.target.value });
                      }}
                      placeholder="ornek-yazi-basligi"
                    />
                    <FieldHint>
                      /blog/<strong>{form.slug || 'slug'}</strong> adresinde
                      yayınlanır. Başlıktan otomatik oluşur.
                    </FieldHint>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="post-preset"
                      className="font-mono text-[10px] text-[#8a8984] uppercase"
                    >
                      İnteraktif Simülatör
                    </label>
                    <select
                      id="post-preset"
                      value={form.playgroundPreset}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          playgroundPreset: e.target.value as
                            | PlaygroundPresetId
                            | '',
                        })
                      }
                      className="h-10 w-full rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] px-3 text-sm text-[#f0ede6] focus:border-[#ff4d00] focus:outline-none"
                    >
                      {PRESETS.map((preset) => (
                        <option key={preset.label} value={preset.value}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                    <FieldHint>
                      Yazının sonuna canlı etkileşimli bir deney alanı ekler.
                    </FieldHint>
                  </div>
                </div>

                <div className="space-y-4 border-t border-[#f0ede6]/10 pt-4">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-[#ff4d00] uppercase">
                    İngilizce (EN) Çeviri Alanları
                  </p>
                  <FieldHint>
                    Boş bırakılan İngilizce alanlar kayıt sırasında Türkçe
                    içerikten otomatik olarak doldurulur.
                  </FieldHint>
                  <Input
                    aria-label="İngilizce yazı başlığı"
                    value={form.titleEn}
                    onChange={(e) =>
                      setForm({ ...form, titleEn: e.target.value })
                    }
                    placeholder="English title (optional)"
                  />
                  <Textarea
                    aria-label="İngilizce kısa özet"
                    rows={2}
                    value={form.excerptEn}
                    onChange={(e) =>
                      setForm({ ...form, excerptEn: e.target.value })
                    }
                    placeholder="English excerpt (optional)"
                  />
                  <RichTextEditor
                    value={form.contentEn}
                    onChange={(md) => setForm({ ...form, contentEn: md })}
                    ariaLabel="İngilizce yazı içeriği"
                    placeholder="Optional English article content..."
                  />
                </div>
              </div>
            </details>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#f0ede6]/12 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setForm(null)}
              >
                İptal
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>Kaydet ve Sitede Güncelle</span>
              </Button>
            </div>
          </form>
        </HardwareModule>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState
          code="WRITING // 0"
          icon={BookOpen}
          title={
            rows.length === 0
              ? 'Henüz yazı eklenmemiş'
              : 'Bu filtrede yazı bulunmuyor'
          }
          description="İlk makalenizi veya kaynak atıflı haber özetinizi ekleyerek /blog arşivinde yayınlayabilirsiniz."
          actionLabel="İlk Yazıyı Ekle"
          onAction={openNewForm}
        />
      ) : (
        <div className="divide-y divide-[#f0ede6]/12 border-y border-[#f0ede6]/12">
          {filtered.map((row) => {
            const busy = busyId === row.id;
            return (
              <div
                key={row.id}
                className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={row.type === 'NEWS' ? 'bone' : 'signal'}>
                      {row.type === 'NEWS' ? 'Haber' : 'Makale'}
                    </Badge>
                    <span className="font-display text-base font-medium text-[#f0ede6]">
                      {row.titleTr}
                    </span>
                    <Badge variant={row.published ? 'default' : 'outline'}>
                      {row.published ? 'Yayında' : 'Taslak'}
                    </Badge>
                    {row.featured ? (
                      <span className="font-mono text-[10px] text-[#ff4d00] uppercase">
                        Manşet
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate font-mono text-[11px] text-[#8a8984]">
                    {`/blog/${row.slug} · ${row.readingTimeMin} dk${
                      row.publishedAt
                        ? ` · ${formatDate(row.publishedAt, 'tr')}`
                        : ''
                    }`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEditForm(row)}
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Düzenle</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() =>
                      void handleToggle(row.id, 'published', !row.published)
                    }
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
                    aria-label={
                      row.featured
                        ? `${row.titleTr} manşetten kaldır`
                        : `${row.titleTr} manşete al`
                    }
                    onClick={() =>
                      void handleToggle(row.id, 'featured', !row.featured)
                    }
                  >
                    <Star
                      className={cn(
                        'h-3.5 w-3.5',
                        row.featured
                          ? 'fill-[#ff4d00] text-[#ff4d00]'
                          : 'text-[#8a8984]'
                      )}
                    />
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

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Yazıyı silmek istediğinize emin misiniz?"
        description={
          deleteTarget
            ? `“${deleteTarget.titleTr}” kaydı veritabanından kalıcı olarak silinecek ve siteden kaldırılacak.`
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
