'use client';

import * as React from 'react';
import {
  AlertCircle,
  Check,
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
import { HardwareModule } from '@/components/ui/hardware-module';
import { Input, Textarea } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { PlaygroundPresetId, PostType } from '@/types/content';
import { RichTextEditor } from './RichTextEditor';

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

const PRESETS: Array<PlaygroundPresetId | ''> = [
  '',
  'motion',
  'queue',
  'sync',
  'shader',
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
    published: false,
  };
}

function toFormState(row: AdminPostRow): FormState {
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
    playgroundPreset: (row.playgroundPreset as PlaygroundPresetId | null) ?? '',
    featured: row.featured,
    published: row.published,
  };
}

export function AdminPostsClient({
  initialPosts,
}: {
  initialPosts: AdminPostRow[];
}) {
  const [rows, setRows] = React.useState(initialPosts);
  const [filterType, setFilterType] = React.useState<'ALL' | PostType>('ALL');
  const [editing, setEditing] = React.useState<FormState | null>(null);
  const [langTab, setLangTab] = React.useState<'tr' | 'en'>('tr');
  const [pending, setPending] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(
    null
  );

  const filtered = rows.filter(
    (r) => filterType === 'ALL' || r.type === filterType
  );

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    setPending(true);
    setFeedback(null);

    const payload = {
      ...(editing.id ? { id: editing.id } : {}),
      slug: editing.slug.trim(),
      titleTr: editing.titleTr,
      titleEn: editing.titleEn,
      excerptTr: editing.excerptTr,
      excerptEn: editing.excerptEn,
      contentTr: editing.contentTr,
      contentEn: editing.contentEn,
      type: editing.type,
      tags: editing.tags
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      readingTimeMin: Number(editing.readingTimeMin),
      sourceName: editing.sourceName.trim(),
      sourceUrl: editing.sourceUrl.trim(),
      playgroundPreset: editing.playgroundPreset || null,
      featured: editing.featured,
      published: editing.published,
    };

    const res = await savePostAction(payload);
    setPending(false);
    if (!res.ok) {
      setFeedback({ kind: 'err', text: res.error ?? 'Kayıt başarısız.' });
      return;
    }

    setFeedback({ kind: 'ok', text: 'Yazı kaydedildi ve önbellek yenilendi.' });
    window.location.reload();
  };

  const handleToggle = async (
    id: string,
    flag: 'published' | 'featured',
    nextVal: boolean
  ) => {
    const res = await togglePostFlagAction(id, flag, nextVal);
    if (!res.ok) {
      setFeedback({ kind: 'err', text: res.error ?? 'Güncellenemedi.' });
      return;
    }
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [flag]: nextVal } : row))
    );
  };

  const handleDelete = async (id: string) => {
    const res = await deletePostAction(id);
    if (!res.ok) {
      setFeedback({ kind: 'err', text: res.error ?? 'Silinemedi.' });
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== id));
    setConfirmDeleteId(null);
    if (editing?.id === id) setEditing(null);
    setFeedback({ kind: 'ok', text: 'Yazı silindi.' });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f0ede6]/12 pb-5">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
            {'ADMIN // YAZILAR & TELGRAF CMS'}
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-[#f0ede6] sm:text-3xl">
            Yazılar ({rows.length})
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] p-0.5 font-mono text-[10px]">
            {(['ALL', 'ARTICLE', 'NEWS'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterType(tab)}
                className={cn(
                  'rounded-[1px] px-2.5 py-1 uppercase',
                  filterType === tab
                    ? 'bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                    : 'text-[#8a8984]'
                )}
              >
                {tab}
              </button>
            ))}
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              setEditing(emptyForm());
              setLangTab('tr');
              setFeedback(null);
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Yeni Yazı</span>
          </Button>
        </div>
      </header>

      {feedback ? (
        <div
          role="status"
          className={cn(
            'flex items-center gap-2 rounded-[2px] border px-4 py-2.5 font-mono text-xs',
            feedback.kind === 'ok'
              ? 'border-[#22c55e]/50 bg-[#22c55e]/10 text-[#86efac]'
              : 'border-[#ff4d00]/60 bg-[#ff4d00]/10 text-[#ff4d00]'
          )}
        >
          {feedback.kind === 'ok' ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <AlertCircle className="h-3.5 w-3.5" />
          )}
          <span>{feedback.text}</span>
        </div>
      ) : null}

      {editing ? (
        <HardwareModule tone="chassis" className="p-5 sm:p-6">
          <form onSubmit={(e) => void handleSave(e)} className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ede6]/12 pb-4">
              <h2 className="font-display text-lg font-semibold text-[#f0ede6]">
                {editing.id ? `Düzenle: ${editing.slug}` : 'Yeni Yazı Oluştur'}
              </h2>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-[2px] border border-[#f0ede6]/16 bg-[#0a0b0c] p-0.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setLangTab('tr')}
                    className={cn(
                      'rounded-[1px] px-3 py-1 uppercase',
                      langTab === 'tr'
                        ? 'bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                        : 'text-[#8a8984]'
                    )}
                  >
                    TR
                  </button>
                  <button
                    type="button"
                    onClick={() => setLangTab('en')}
                    className={cn(
                      'rounded-[1px] px-3 py-1 uppercase',
                      langTab === 'en'
                        ? 'bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                        : 'text-[#8a8984]'
                    )}
                  >
                    EN
                  </button>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditing(null)}
                >
                  İptal
                </Button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#8a8984] uppercase">Slug *</span>
                <Input
                  required
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                />
              </label>
              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#8a8984] uppercase">Tür</span>
                <select
                  value={editing.type}
                  onChange={(e) =>
                    setEditing({ ...editing, type: e.target.value as PostType })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#f0ede6]/18 bg-[#0a0b0c] px-3 font-mono text-xs text-[#f0ede6]"
                >
                  <option value="ARTICLE">ARTICLE</option>
                  <option value="NEWS">NEWS (FSEK atıf zorunlu)</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#8a8984] uppercase">
                  Okuma Süresi (dk)
                </span>
                <Input
                  type="number"
                  min={1}
                  max={120}
                  value={editing.readingTimeMin}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      readingTimeMin: Number(e.target.value),
                    })
                  }
                />
              </label>
              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#8a8984] uppercase">
                  Playground Preset
                </span>
                <select
                  value={editing.playgroundPreset}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      playgroundPreset: e.target.value as PlaygroundPresetId | '',
                    })
                  }
                  className="h-10 w-full rounded-[2px] border border-[#f0ede6]/18 bg-[#0a0b0c] px-3 font-mono text-xs text-[#f0ede6]"
                >
                  {PRESETS.map((p) => (
                    <option key={p || 'none'} value={p}>
                      {p || 'Yok'}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {editing.type === 'NEWS' ? (
              <div className="grid gap-4 rounded-[2px] border border-[#ff4d00]/45 bg-[#ff4d00]/8 p-4 sm:grid-cols-2">
                <label className="space-y-1">
                  <span className="font-mono text-[10px] text-[#ff4d00] uppercase">
                    FSEK Kaynak Adı (Zorunlu) *
                  </span>
                  <Input
                    required
                    value={editing.sourceName}
                    onChange={(e) =>
                      setEditing({ ...editing, sourceName: e.target.value })
                    }
                    placeholder="Örn: PostgreSQL Blog"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-mono text-[10px] text-[#ff4d00] uppercase">
                    Birincil Kaynak URL (https:// Zorunlu) *
                  </span>
                  <Input
                    required
                    type="url"
                    value={editing.sourceUrl}
                    onChange={(e) =>
                      setEditing({ ...editing, sourceUrl: e.target.value })
                    }
                    placeholder="https://..."
                  />
                </label>
              </div>
            ) : null}

            {langTab === 'tr' ? (
              <div className="space-y-4">
                <label className="block space-y-1">
                  <span className="font-mono text-[10px] text-[#8a8984] uppercase">Başlık (TR) *</span>
                  <Input
                    required
                    value={editing.titleTr}
                    onChange={(e) => setEditing({ ...editing, titleTr: e.target.value })}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-mono text-[10px] text-[#8a8984] uppercase">Özet (TR) *</span>
                  <Textarea
                    required
                    rows={2}
                    value={editing.excerptTr}
                    onChange={(e) => setEditing({ ...editing, excerptTr: e.target.value })}
                  />
                </label>
                <div className="space-y-1">
                  <span className="font-mono text-[10px] text-[#8a8984] uppercase">
                    İçerik (TR — Tiptap / Markdown) *
                  </span>
                  <RichTextEditor
                    value={editing.contentTr}
                    onChange={(md) => setEditing({ ...editing, contentTr: md })}
                    ariaLabel="Yazı içeriği TR"
                    minHeightClass="min-h-[320px]"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="font-mono text-[10px] text-[#8a8984]">
                  EN alanları boş bırakılırsa otomatik TR içeriğinden doldurulur.
                </p>
                <label className="block space-y-1">
                  <span className="font-mono text-[10px] text-[#8a8984] uppercase">Title (EN)</span>
                  <Input
                    value={editing.titleEn}
                    onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-mono text-[10px] text-[#8a8984] uppercase">Excerpt (EN)</span>
                  <Textarea
                    rows={2}
                    value={editing.excerptEn}
                    onChange={(e) => setEditing({ ...editing, excerptEn: e.target.value })}
                  />
                </label>
                <div className="space-y-1">
                  <span className="font-mono text-[10px] text-[#8a8984] uppercase">
                    Content (EN — Tiptap / Markdown)
                  </span>
                  <RichTextEditor
                    value={editing.contentEn}
                    onChange={(md) => setEditing({ ...editing, contentEn: md })}
                    ariaLabel="Post content EN"
                    minHeightClass="min-h-[320px]"
                  />
                </div>
              </div>
            )}

            <label className="block space-y-1">
              <span className="font-mono text-[10px] text-[#8a8984] uppercase">
                Etiketler (virgülle)
              </span>
              <Input
                value={editing.tags}
                onChange={(e) => setEditing({ ...editing, tags: e.target.value })}
                placeholder="postgresql, architecture, nextjs"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#f0ede6]/12 pt-4">
              <div className="flex flex-wrap gap-5 font-mono text-xs text-[#f0ede6]">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.published}
                    onChange={(e) =>
                      setEditing({ ...editing, published: e.target.checked })
                    }
                    className="accent-[#ff4d00]"
                  />
                  <span>Yayında</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) =>
                      setEditing({ ...editing, featured: e.target.checked })
                    }
                    className="accent-[#ff4d00]"
                  />
                  <span>Öne Çıkan</span>
                </label>
              </div>
              <Button type="submit" variant="primary" disabled={pending}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>{pending ? 'Kaydediliyor...' : 'Yazıyı Kaydet'}</span>
              </Button>
            </div>
          </form>
        </HardwareModule>
      ) : null}

      <div className="overflow-x-auto rounded-[2px] border border-[#f0ede6]/12 bg-[#0e1013]">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#f0ede6]/12 font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
              <th className="p-3">Başlık</th>
              <th className="p-3">Tür</th>
              <th className="p-3">Durum</th>
              <th className="p-3 text-right">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0ede6]/8">
            {filtered.map((row) => (
              <tr key={row.id} className="hover:bg-[#121316]">
                <td className="p-3">
                  <p className="font-display text-sm font-medium text-[#f0ede6]">
                    {row.titleTr}
                  </p>
                  <p className="font-mono text-[10px] text-[#8a8984]">
                    {row.slug}
                  </p>
                </td>
                <td className="p-3">
                  <Badge variant={row.type === 'NEWS' ? 'bone' : 'signal'}>
                    {row.type}
                  </Badge>
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant={row.published ? 'signal' : 'default'}>
                      {row.published ? 'YAYINDA' : 'TASLAK'}
                    </Badge>
                    {row.featured ? <Badge variant="bone">ÖNE ÇIKAN</Badge> : null}
                  </div>
                </td>
                <td className="p-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        void handleToggle(row.id, 'published', !row.published)
                      }
                      aria-label={row.published ? 'Taslağa al' : 'Yayınla'}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#f0ede6]/16 text-[#8a8984] hover:border-[#ff4d00] hover:text-[#ff4d00]"
                    >
                      {row.published ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void handleToggle(row.id, 'featured', !row.featured)
                      }
                      aria-label={row.featured ? 'Öne çıkarmayı kaldır' : 'Öne çıkar'}
                      className={cn(
                        'inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#f0ede6]/16 hover:border-[#ff4d00]',
                        row.featured ? 'text-[#ff4d00]' : 'text-[#8a8984]'
                      )}
                    >
                      <Star className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(toFormState(row));
                        setLangTab('tr');
                        setFeedback(null);
                      }}
                      aria-label={`${row.titleTr} düzenle`}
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
                        aria-label={`${row.titleTr} sil`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#f0ede6]/16 text-[#8a8984] hover:border-[#ff4d00] hover:text-[#ff4d00]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
