'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import {
  ChevronDown,
  Code2,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import {
  deleteProjectAction,
  saveProjectAction,
  toggleProjectFlagAction,
} from '@/actions/admin';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import { HardwareModule } from '@/components/ui/hardware-module';
import { Input, Textarea } from '@/components/ui/input';
import { ProjectSticker } from '@/components/projects/ProjectSticker';
import { cn } from '@/lib/utils';
import type {
  PlaygroundPresetId,
  ProjectCategory,
  ProjectStickerColor,
} from '@/types/content';
import { AdminConfirmDialog } from './AdminConfirmDialog';
import { AdminToast, type AdminToastState } from './AdminToast';

const RichTextEditor = dynamic(
  () => import('./RichTextEditor').then((mod) => mod.RichTextEditor),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[240px] items-center justify-center rounded-[2px] border border-[#f0ede6]/14 bg-[#0a0b0c] font-mono text-xs text-[#8a8984]">
        Editör yükleniyor...
      </div>
    ),
  }
);

export interface AdminProjectRow {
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
  architectureGraph: unknown;
  playgroundPreset: string | null;
  whyIBuiltItTr: string | null;
  whyIBuiltItEn: string | null;
  stickerEnabled: boolean;
  stickerText: string | null;
  stickerColor: ProjectStickerColor;
  featured: boolean;
  published: boolean;
  sortOrder: number;
}

const CATEGORIES: Array<{ value: ProjectCategory; label: string }> = [
  { value: 'FULLSTACK', label: 'Full-Stack' },
  { value: 'SYSTEMS', label: 'Sistem' },
  { value: 'MOBILE', label: 'Mobil' },
  { value: 'AI', label: 'Yapay Zekâ' },
  { value: 'CREATIVE_3D', label: '3D & Shader' },
];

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

const STICKER_COLORS: Array<{ value: ProjectStickerColor; label: string; swatch: string }> = [
  { value: 'signal', label: 'Signal', swatch: 'bg-[#ff4d00]' },
  { value: 'amber', label: 'Amber', swatch: 'bg-[#ffd400]' },
  { value: 'bone', label: 'Bone', swatch: 'bg-[#f0ede6]' },
  { value: 'emerald', label: 'Emerald', swatch: 'bg-[#22c55e]' },
];

interface FormState {
  id?: string;
  slug: string;
  titleTr: string;
  titleEn: string;
  taglineTr: string;
  taglineEn: string;
  summaryTr: string;
  summaryEn: string;
  architectureTr: string;
  architectureEn: string;
  highlightsTr: string;
  highlightsEn: string;
  category: ProjectCategory;
  techStack: string;
  coverImage: string;
  liveUrl: string;
  githubUrl: string;
  year: number;
  status: string;
  architectureGraph: string;
  playgroundPreset: PlaygroundPresetId | '';
  whyIBuiltItTr: string;
  whyIBuiltItEn: string;
  stickerEnabled: boolean;
  stickerText: string;
  stickerColor: ProjectStickerColor;
  featured: boolean;
  published: boolean;
  sortOrder: number;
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
    taglineTr: '',
    taglineEn: '',
    summaryTr: '',
    summaryEn: '',
    architectureTr: '',
    architectureEn: '',
    highlightsTr: '',
    highlightsEn: '',
    category: 'FULLSTACK',
    techStack: '',
    coverImage: '',
    liveUrl: '',
    githubUrl: '',
    year: new Date().getFullYear(),
    status: 'Production',
    architectureGraph: '',
    playgroundPreset: '',
    whyIBuiltItTr: '',
    whyIBuiltItEn: '',
    stickerEnabled: false,
    stickerText: '',
    stickerColor: 'amber',
    featured: false,
    published: true,
    sortOrder: 0,
  };
}

function rowToForm(row: AdminProjectRow): FormState {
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
    taglineTr: row.taglineTr,
    taglineEn: row.taglineEn,
    summaryTr: row.summaryTr,
    summaryEn: row.summaryEn,
    architectureTr: row.architectureTr ?? '',
    architectureEn: row.architectureEn ?? '',
    highlightsTr: row.highlightsTr.join('\n'),
    highlightsEn: row.highlightsEn.join('\n'),
    category: row.category,
    techStack: row.techStack.join(', '),
    coverImage: row.coverImage ?? '',
    liveUrl: row.liveUrl ?? '',
    githubUrl: row.githubUrl ?? '',
    year: row.year,
    status: row.status,
    architectureGraph: row.architectureGraph
      ? JSON.stringify(row.architectureGraph, null, 2)
      : '',
    playgroundPreset: validPreset,
    whyIBuiltItTr: row.whyIBuiltItTr ?? '',
    whyIBuiltItEn: row.whyIBuiltItEn ?? '',
    stickerEnabled: row.stickerEnabled,
    stickerText: row.stickerText ?? '',
    stickerColor: row.stickerColor,
    featured: row.featured,
    published: row.published,
    sortOrder: row.sortOrder,
  };
}

function FieldHint({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] leading-snug text-[#8a8984]">{children}</p>;
}

export function AdminProjectsClient({
  initialProjects,
}: {
  initialProjects: AdminProjectRow[];
}) {
  const [rows, setRows] = React.useState(initialProjects);
  const [form, setForm] = React.useState<FormState | null>(null);
  const [slugTouched, setSlugTouched] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<AdminProjectRow | null>(
    null
  );
  const [deleting, setDeleting] = React.useState(false);
  const [toast, setToast] = React.useState<AdminToastState | null>(null);

  const openNewForm = () => {
    setForm(emptyForm());
    setSlugTouched(false);
  };

  const openEditForm = (row: AdminProjectRow) => {
    setForm(rowToForm(row));
    setSlugTouched(true);
  };

  const rawGraph = form?.architectureGraph ?? '';
  const jsonValidationHint = React.useMemo(() => {
    if (!rawGraph.trim()) return null;
    try {
      const parsed = JSON.parse(rawGraph) as {
        nodes?: unknown;
        edges?: unknown;
      };
      if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
        return { ok: false, text: 'JSON içinde "nodes" ve "edges" dizileri gerekli.' };
      }
      return {
        ok: true,
        text: `Geçerli JSON: ${parsed.nodes.length} düğüm, ${parsed.edges.length} bağlantı.`,
      };
    } catch {
      return { ok: false, text: 'JSON sözdizimi hatalı. Kaydetmeden önce kontrol edin.' };
    }
  }, [rawGraph]);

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
      taglineTr: form.taglineTr,
      taglineEn: form.taglineEn,
      summaryTr: form.summaryTr,
      summaryEn: form.summaryEn,
      architectureTr: form.architectureTr || null,
      architectureEn: form.architectureEn || null,
      highlightsTr: form.highlightsTr
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      highlightsEn: form.highlightsEn
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      category: form.category,
      techStack: form.techStack
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      coverImage: form.coverImage,
      liveUrl: form.liveUrl,
      githubUrl: form.githubUrl,
      year: Number(form.year),
      status: form.status,
      architectureGraph: form.architectureGraph.trim() || null,
      playgroundPreset: form.playgroundPreset || null,
      whyIBuiltItTr: form.whyIBuiltItTr.trim() || null,
      whyIBuiltItEn: form.whyIBuiltItEn.trim() || null,
      stickerEnabled: form.stickerEnabled,
      stickerText: form.stickerText.trim() || null,
      stickerColor: form.stickerColor,
      featured: form.featured,
      published: form.published,
      sortOrder: Number(form.sortOrder),
    };

    try {
      const res = await saveProjectAction(payload);
      if (!res.ok || !res.data) {
        setToast({ kind: 'err', text: res.error ?? 'Proje kaydedilemedi.' });
        setSaving(false);
        return;
      }

      const nextRow: AdminProjectRow = {
        id: res.data.id,
        slug: res.data.slug,
        titleTr: payload.titleTr.trim(),
        titleEn: (payload.titleEn || payload.titleTr).trim(),
        taglineTr: payload.taglineTr.trim(),
        taglineEn: (payload.taglineEn || payload.taglineTr).trim(),
        summaryTr: payload.summaryTr.trim(),
        summaryEn: (payload.summaryEn || payload.summaryTr).trim(),
        architectureTr: payload.architectureTr,
        architectureEn: payload.architectureEn || payload.architectureTr,
        highlightsTr: payload.highlightsTr,
        highlightsEn:
          payload.highlightsEn.length > 0
            ? payload.highlightsEn
            : payload.highlightsTr,
        category: payload.category,
        techStack: payload.techStack,
        coverImage: payload.coverImage || null,
        liveUrl: payload.liveUrl || null,
        githubUrl: payload.githubUrl || null,
        year: payload.year,
        status: payload.status.trim(),
        architectureGraph: payload.architectureGraph
          ? JSON.parse(payload.architectureGraph)
          : null,
        playgroundPreset: payload.playgroundPreset,
        whyIBuiltItTr: payload.whyIBuiltItTr,
        whyIBuiltItEn: payload.whyIBuiltItTr
          ? payload.whyIBuiltItEn || payload.whyIBuiltItTr
          : payload.whyIBuiltItEn,
        stickerEnabled: payload.stickerEnabled,
        stickerText: payload.stickerText,
        stickerColor: payload.stickerColor,
        featured: payload.featured,
        published: payload.published,
        sortOrder: payload.sortOrder,
      };

      setRows((prev) => {
        const exists = prev.some((item) => item.id === nextRow.id);
        const updated = exists
          ? prev.map((item) => (item.id === nextRow.id ? nextRow : item))
          : [nextRow, ...prev];
        return [...updated].sort(
          (a, b) => a.sortOrder - b.sortOrder || b.year - a.year
        );
      });
      setForm(null);
      setToast({ kind: 'ok', text: 'Proje kaydedildi ve sitede güncellendi.' });
    } catch {
      setToast({ kind: 'err', text: 'Proje kaydedilemedi.' });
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
      const res = await toggleProjectFlagAction(id, flag, next);
      if (!res.ok) {
        setToast({ kind: 'err', text: res.error ?? 'Durum güncellenemedi.' });
        return;
      }
      setRows((prev) =>
        prev.map((row) => (row.id === id ? { ...row, [flag]: next } : row))
      );
      setToast({
        kind: 'ok',
        text:
          flag === 'published'
            ? next
              ? 'Proje yayınlandı.'
              : 'Proje taslağa alındı.'
            : next
              ? 'Proje öne çıkarıldı.'
              : 'Proje öne çıkarmadan kaldırıldı.',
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
      const res = await deleteProjectAction(deleteTarget.id);
      if (!res.ok) {
        setToast({ kind: 'err', text: res.error ?? 'Proje silinemedi.' });
        return;
      }
      setRows((prev) => prev.filter((row) => row.id !== deleteTarget.id));
      if (form?.id === deleteTarget.id) setForm(null);
      setDeleteTarget(null);
      setToast({ kind: 'ok', text: 'Proje silindi.' });
    } catch {
      setToast({ kind: 'err', text: 'Proje silinemedi.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f0ede6]/12 pb-5">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
            {'İÇERİK // PROJELER'}
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-[#f0ede6] sm:text-3xl">
            Projeler ({rows.length})
          </h1>
          <p className="mt-1 text-xs text-[#8a8984]">
            Ana sayfa vitrini ve /projeler dizinindeki tüm sistem kayıtlarını
            buradan yönetebilirsiniz.
          </p>
        </div>

        <Button type="button" variant="primary" size="sm" onClick={openNewForm}>
          <Plus className="h-3.5 w-3.5" />
          <span>Yeni Proje</span>
        </Button>
      </header>

      {form ? (
        <HardwareModule tone="chassis" className="p-5 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ede6]/12 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#f0ede6]">
                  {form.id ? 'Projeyi Düzenle' : 'Yeni Proje Oluştur'}
                </h2>
                <p className="mt-0.5 text-xs text-[#8a8984]">
                  Önce Türkçe temel bilgileri girin; URL ve İngilizce çeviri gibi
                  teknik alanlar alttaki Gelişmiş Ayarlar bölümündedir.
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
                <label
                  htmlFor="proj-title-tr"
                  className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                >
                  Proje Başlığı *
                </label>
                <Input
                  id="proj-title-tr"
                  required
                  value={form.titleTr}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Örn: KuzeyPulse Gözlemlenebilirlik Platformu"
                />
                <FieldHint>
                  Ana sayfa indeksinde ve proje detay sayfasının en üstünde dev
                  başlık olarak görünür.
                </FieldHint>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="proj-tagline-tr"
                  className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                >
                  Kısa Slogan *
                </label>
                <Input
                  id="proj-tagline-tr"
                  required
                  value={form.taglineTr}
                  onChange={(e) =>
                    setForm({ ...form, taglineTr: e.target.value })
                  }
                  placeholder="Örn: Gerçek zamanlı telemetri boru hattı ve çok kiracılı alarm motoru."
                />
                <FieldHint>
                  Proje listesinde ve arama motoru önizlemesinde başlığın hemen
                  altında yer alan tek cümlelik özet.
                </FieldHint>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="proj-category"
                    className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                  >
                    Kategori
                  </label>
                  <select
                    id="proj-category"
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as ProjectCategory,
                      })
                    }
                    className="h-10 w-full rounded-[2px] border border-[#f0ede6]/16 bg-[#0a0b0c] px-3 text-sm text-[#f0ede6] focus:border-[#ff4d00] focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                  <FieldHint>
                    /projeler sayfasındaki kategori filtreleme düğmelerinde kullanılır.
                  </FieldHint>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="proj-year"
                    className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                  >
                    Yıl
                  </label>
                  <Input
                    id="proj-year"
                    type="number"
                    min={2000}
                    max={2100}
                    value={form.year}
                    onChange={(e) =>
                      setForm({ ...form, year: Number(e.target.value) })
                    }
                  />
                  <FieldHint>
                    Proje satırında kategori yanında gösterilen üretim yılı.
                  </FieldHint>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="proj-status"
                    className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                  >
                    Durum
                  </label>
                  <Input
                    id="proj-status"
                    required
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    placeholder="Production / Beta / Arşiv"
                  />
                  <FieldHint>
                    Detay sayfasında projenin mevcut yaşam döngüsü etiketi olarak
                    listelenir.
                  </FieldHint>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="proj-summary-tr"
                  className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                >
                  Özet Açıklama *
                </label>
                <Textarea
                  id="proj-summary-tr"
                  required
                  rows={4}
                  value={form.summaryTr}
                  onChange={(e) =>
                    setForm({ ...form, summaryTr: e.target.value })
                  }
                  placeholder="Bu proje hangi problemi çözüyor, nasıl bir mimariyle geliştirildi?"
                />
                <FieldHint>
                  Proje detayındaki “01 // Teknik özet” bölümünde ilk paragraf
                  olarak yayınlanır.
                </FieldHint>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="proj-highlights-tr"
                    className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                  >
                    Öne Çıkan Maddeler
                  </label>
                  <Textarea
                    id="proj-highlights-tr"
                    rows={4}
                    value={form.highlightsTr}
                    onChange={(e) =>
                      setForm({ ...form, highlightsTr: e.target.value })
                    }
                    placeholder={'Her satıra bir madde yazın.\nÖrn: p95 gecikmede %60 düşüş'}
                  />
                  <FieldHint>
                    Her satır, proje detay sayfasında onay işaretli mühendislik
                    maddesi olarak görünür.
                  </FieldHint>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="proj-tech"
                    className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                  >
                    Kullanılan Teknolojiler
                  </label>
                  <Textarea
                    id="proj-tech"
                    rows={4}
                    value={form.techStack}
                    onChange={(e) =>
                      setForm({ ...form, techStack: e.target.value })
                    }
                    placeholder="Örn: TypeScript, Next.js, PostgreSQL, Prisma 7, Redis"
                  />
                  <FieldHint>
                    Virgülle ayırarak girin; sağdaki teknoloji yığını kutusunda
                    etiket olarak listelenir.
                  </FieldHint>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase">
                  Mimari Notlar (İsteğe bağlı)
                </p>
                <RichTextEditor
                  value={form.architectureTr}
                  onChange={(md) => setForm({ ...form, architectureTr: md })}
                  ariaLabel="Proje mimari notları"
                  placeholder="Veri akışı, indeks kararları veya kod blokları ekleyin..."
                />
                <FieldHint>
                  Proje detay sayfasında “03 // Mimari notlar” başlığı altında
                  kod renklendirmeli olarak gösterilir.
                </FieldHint>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="proj-why-tr"
                  className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                >
                  Neden Yaptım? (Samimi Günlük Notu — Opsiyonel)
                </label>
                <Textarea
                  id="proj-why-tr"
                  rows={2}
                  maxLength={600}
                  value={form.whyIBuiltItTr}
                  onChange={(e) =>
                    setForm({ ...form, whyIBuiltItTr: e.target.value })
                  }
                  placeholder="Örn: Gece yarısı RabbitMQ ayakta tutmaktan sıkılıp kendi küçük kuyruğumu yazdım."
                />
                <FieldHint>
                  Doluysa proje kartı ve detay sayfasında kişisel not olarak
                  gösterilir; boş bırakırsanız gizlenir.
                </FieldHint>
              </div>

              <div className="space-y-3 rounded-[2px] border border-[#f0ede6]/12 bg-[#0a0b0c]/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-[11px] font-medium text-[#f0ede6] uppercase">
                    <input
                      type="checkbox"
                      checked={form.stickerEnabled}
                      onChange={(e) =>
                        setForm({ ...form, stickerEnabled: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#ff4d00]"
                    />
                    <span>Retro Sticker Etiketi Göster</span>
                  </label>
                  {form.stickerEnabled && form.stickerText.trim() ? (
                    <ProjectSticker
                      text={form.stickerText.trim()}
                      color={form.stickerColor}
                    />
                  ) : null}
                </div>

                {form.stickerEnabled ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      aria-label="Sticker metni"
                      maxLength={32}
                      value={form.stickerText}
                      onChange={(e) =>
                        setForm({ ...form, stickerText: e.target.value })
                      }
                      placeholder="v2.4 / WIP / Self-hosted / Coffee-fueled"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      {STICKER_COLORS.map((item) => (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() =>
                            setForm({ ...form, stickerColor: item.value })
                          }
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1.5 font-mono text-[10px] uppercase transition-colors',
                            form.stickerColor === item.value
                              ? 'border-[#ff4d00] bg-[#181a1f] text-[#f0ede6]'
                              : 'border-[#f0ede6]/14 bg-[#121316] text-[#8a8984] hover:text-[#f0ede6]'
                          )}
                        >
                          <span className={cn('h-2.5 w-2.5 rounded-[1px]', item.swatch)} />
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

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
                  <span>Öne çıkan (ana sayfada öncelikli)</span>
                </label>
              </div>
            </div>

            {/* Closed-by-default Advanced Settings */}
            <details className="group rounded-[2px] border border-[#f0ede6]/14 bg-[#0a0b0c]/80">
              <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-mono text-[11px] font-medium tracking-[0.12em] text-[#f0ede6] uppercase transition-colors hover:text-[#ff4d00]">
                <span>Gelişmiş Ayarlar (URL, Medya, Diyagram JSON & İngilizce)</span>
                <ChevronDown className="h-4 w-4 text-[#8a8984] transition-transform group-open:rotate-180" />
              </summary>

              <div className="space-y-5 border-t border-[#f0ede6]/10 p-4 sm:p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="proj-slug"
                      className="font-mono text-[10px] text-[#8a8984] uppercase"
                    >
                      URL Kısa Adı (Slug)
                    </label>
                    <Input
                      id="proj-slug"
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setForm({ ...form, slug: e.target.value });
                      }}
                      placeholder="ornek-proje-adi"
                    />
                    <FieldHint>
                      /projeler/<strong>{form.slug || 'slug'}</strong> adresinde
                      kullanılır. Başlıktan otomatik üretilir.
                    </FieldHint>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="proj-cover"
                      className="font-mono text-[10px] text-[#8a8984] uppercase"
                    >
                      Kapak Görseli
                    </label>
                    <Input
                      id="proj-cover"
                      value={form.coverImage}
                      onChange={(e) =>
                        setForm({ ...form, coverImage: e.target.value })
                      }
                      placeholder="/projects/kuzeypulse.png"
                    />
                    <FieldHint>
                      Güvenli yerel /projects/*.png veya https:// raster görsel
                      adresi (.svg engellenir).
                    </FieldHint>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="proj-live"
                      className="font-mono text-[10px] text-[#8a8984] uppercase"
                    >
                      Canlı Sistem Linki
                    </label>
                    <Input
                      id="proj-live"
                      value={form.liveUrl}
                      onChange={(e) =>
                        setForm({ ...form, liveUrl: e.target.value })
                      }
                      placeholder="https://ornek.dev"
                    />
                    <FieldHint>
                      Yalnızca https:// ile başlayan canlı demo bağlantısı.
                    </FieldHint>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="proj-github"
                      className="font-mono text-[10px] text-[#8a8984] uppercase"
                    >
                      GitHub Deposu
                    </label>
                    <Input
                      id="proj-github"
                      value={form.githubUrl}
                      onChange={(e) =>
                        setForm({ ...form, githubUrl: e.target.value })
                      }
                      placeholder="https://github.com/cankoroot/repo"
                    />
                    <FieldHint>
                      Proje detayındaki “Kaynak kod” butonunun yönleneceği adres.
                    </FieldHint>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="proj-sort"
                      className="font-mono text-[10px] text-[#8a8984] uppercase"
                    >
                      Sıralama Önceliği
                    </label>
                    <Input
                      id="proj-sort"
                      type="number"
                      min={0}
                      max={10000}
                      value={form.sortOrder}
                      onChange={(e) =>
                        setForm({ ...form, sortOrder: Number(e.target.value) })
                      }
                    />
                    <FieldHint>
                      Küçük sayılar (0, 1, 2) dizinde daha üst sırada listelenir.
                    </FieldHint>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="proj-preset"
                      className="font-mono text-[10px] text-[#8a8984] uppercase"
                    >
                      İnteraktif Simülatör Ön Ayarı
                    </label>
                    <select
                      id="proj-preset"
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
                      Seçilirse proje detay sayfasına canlı istemci simülatörü
                      eklenir.
                    </FieldHint>
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-[#f0ede6]/10 pt-4">
                  <label
                    htmlFor="proj-graph"
                    className="font-mono text-[10px] text-[#8a8984] uppercase"
                  >
                    Mimari Diyagram JSON (React Flow)
                  </label>
                  <Textarea
                    id="proj-graph"
                    rows={6}
                    value={form.architectureGraph}
                    onChange={(e) =>
                      setForm({ ...form, architectureGraph: e.target.value })
                    }
                    placeholder='{"nodes": [], "edges": []}'
                    className="font-mono text-xs"
                  />
                  {jsonValidationHint ? (
                    <p
                      className={cn(
                        'font-mono text-[11px]',
                        jsonValidationHint.ok
                          ? 'text-[#86efac]'
                          : 'text-[#ff4d00]'
                      )}
                    >
                      {jsonValidationHint.text}
                    </p>
                  ) : (
                    <FieldHint>
                      İnteraktif sistem topolojisi şeması (maks. 25 düğüm, 50
                      bağlantı, 32 KB). Boş bırakılabilir.
                    </FieldHint>
                  )}
                </div>

                <div className="space-y-4 border-t border-[#f0ede6]/10 pt-4">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-[#ff4d00] uppercase">
                    İngilizce (EN) Çeviri Alanları
                  </p>
                  <FieldHint>
                    Boş bırakılan İngilizce alanlar kayıt sırasında Türkçe
                    içerikten otomatik olarak doldurulur.
                  </FieldHint>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      aria-label="İngilizce proje başlığı"
                      value={form.titleEn}
                      onChange={(e) =>
                        setForm({ ...form, titleEn: e.target.value })
                      }
                      placeholder="English title (optional)"
                    />
                    <Input
                      aria-label="İngilizce kısa slogan"
                      value={form.taglineEn}
                      onChange={(e) =>
                        setForm({ ...form, taglineEn: e.target.value })
                      }
                      placeholder="English tagline (optional)"
                    />
                  </div>
                  <Textarea
                    aria-label="İngilizce özet açıklama"
                    rows={3}
                    value={form.summaryEn}
                    onChange={(e) =>
                      setForm({ ...form, summaryEn: e.target.value })
                    }
                    placeholder="English summary (optional)"
                  />
                  <Textarea
                    aria-label="İngilizce neden yaptım notu"
                    rows={2}
                    maxLength={600}
                    value={form.whyIBuiltItEn}
                    onChange={(e) =>
                      setForm({ ...form, whyIBuiltItEn: e.target.value })
                    }
                    placeholder="Why I built it (English, optional)"
                  />
                  <Textarea
                    aria-label="İngilizce öne çıkan maddeler"
                    rows={3}
                    value={form.highlightsEn}
                    onChange={(e) =>
                      setForm({ ...form, highlightsEn: e.target.value })
                    }
                    placeholder="One English highlight per line (optional)"
                  />
                  <div className="space-y-1.5">
                    <p className="font-mono text-[10px] text-[#8a8984] uppercase">
                      İngilizce Mimari Notlar
                    </p>
                    <RichTextEditor
                      value={form.architectureEn}
                      onChange={(md) =>
                        setForm({ ...form, architectureEn: md })
                      }
                      ariaLabel="İngilizce proje mimari notları"
                      placeholder="Optional English architecture markdown..."
                    />
                  </div>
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

      {rows.length === 0 ? (
        <EmptyState
          code="PROJECTS // 0"
          icon={Code2}
          title="Henüz proje eklenmemiş"
          description="İlk projenizi ekleyerek ana sayfa vitrininde ve /projeler dizininde yayınlayabilirsiniz."
          actionLabel="İlk Projeyi Ekle"
          onAction={openNewForm}
        />
      ) : (
        <div className="divide-y divide-[#f0ede6]/12 border-y border-[#f0ede6]/12">
          {rows.map((row) => {
            const busy = busyId === row.id;
            return (
              <div
                key={row.id}
                className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] text-[#ff4d00]">
                      {`${String(row.sortOrder).padStart(2, '0')} //`}
                    </span>
                    <span className="font-display text-base font-medium text-[#f0ede6]">
                      {row.titleTr}
                    </span>
                    <Badge variant={row.published ? 'signal' : 'default'}>
                      {row.published ? 'Yayında' : 'Taslak'}
                    </Badge>
                    {row.featured ? <Badge variant="bone">Öne Çıkan</Badge> : null}
                  </div>
                  <p className="truncate font-mono text-[11px] text-[#8a8984]">
                    {`${row.category} · ${row.year} · /projeler/${row.slug}`}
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
                        ? `${row.titleTr} öne çıkarmayı kaldır`
                        : `${row.titleTr} öne çıkar`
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
        title="Projeyi silmek istediğinize emin misiniz?"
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
