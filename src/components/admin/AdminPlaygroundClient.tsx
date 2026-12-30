'use client';

import * as React from 'react';
import {
  ChevronDown,
  Eye,
  EyeOff,
  Gamepad2,
  Loader2,
  Pencil,
  Plus,
  Quote,
  Save,
  Terminal,
  Trash2,
} from 'lucide-react';
import {
  deleteQuoteAction,
  deleteSideQuestAction,
  saveQuoteAction,
  saveSideQuestAction,
  saveTerminalCommandsAction,
  toggleQuoteActiveAction,
  toggleSideQuestPublishedAction,
} from '@/actions/admin';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import { HardwareModule } from '@/components/ui/hardware-module';
import { Input, Textarea } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { SideQuestKind, TerminalCustomCommand } from '@/types/content';
import { AdminConfirmDialog } from './AdminConfirmDialog';
import { AdminToast, type AdminToastState } from './AdminToast';

export interface AdminQuoteRow {
  id: string;
  textTr: string;
  textEn: string;
  author: string;
  active: boolean;
  sortOrder: number;
}

export interface AdminSideQuestRow {
  id: string;
  slug: string;
  titleTr: string;
  titleEn: string;
  summaryTr: string;
  summaryEn: string;
  kind: SideQuestKind;
  badge: string;
  techStack: string[];
  linkUrl: string;
  published: boolean;
  sortOrder: number;
}

const SIDE_QUEST_KINDS: Array<{ value: SideQuestKind; label: string }> = [
  { value: 'GAME_SERVER', label: 'Oyun Sunucusu' },
  { value: 'MOD', label: 'Mod' },
  { value: 'SCRIPT', label: 'Script' },
  { value: 'EXPERIMENT', label: 'Deney' },
];

type TabId = 'quotes' | 'terminal' | 'sidequests';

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

interface QuoteFormState {
  id?: string;
  textTr: string;
  textEn: string;
  author: string;
  active: boolean;
  sortOrder: number;
}

interface SideQuestFormState {
  id?: string;
  slug: string;
  titleTr: string;
  titleEn: string;
  summaryTr: string;
  summaryEn: string;
  kind: SideQuestKind;
  badge: string;
  techStack: string;
  linkUrl: string;
  published: boolean;
  sortOrder: number;
}

export function AdminPlaygroundClient({
  initialQuotes,
  initialCommands,
  initialSideQuests,
}: {
  initialQuotes: AdminQuoteRow[];
  initialCommands: TerminalCustomCommand[];
  initialSideQuests: AdminSideQuestRow[];
}) {
  const [tab, setTab] = React.useState<TabId>('quotes');
  const [toast, setToast] = React.useState<AdminToastState | null>(null);

  // Quotes state
  const [quotes, setQuotes] = React.useState(initialQuotes);
  const [quoteForm, setQuoteForm] = React.useState<QuoteFormState | null>(null);
  const [savingQuote, setSavingQuote] = React.useState(false);
  const [deleteQuoteTarget, setDeleteQuoteTarget] =
    React.useState<AdminQuoteRow | null>(null);

  // Terminal commands state
  const [commands, setCommands] = React.useState(initialCommands);
  const [previewCmd, setPreviewCmd] = React.useState<string>(
    initialCommands[0]?.command ?? 'whoami'
  );
  const [savingCommands, setSavingCommands] = React.useState(false);

  // Side quests state
  const [quests, setQuests] = React.useState(initialSideQuests);
  const [questForm, setQuestForm] = React.useState<SideQuestFormState | null>(
    null
  );
  const [questSlugTouched, setQuestSlugTouched] = React.useState(false);
  const [savingQuest, setSavingQuest] = React.useState(false);
  const [deleteQuestTarget, setDeleteQuestTarget] =
    React.useState<AdminSideQuestRow | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  // --- Quote handlers ---
  const handleSaveQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteForm) return;
    setSavingQuote(true);
    try {
      const payload = {
        ...(quoteForm.id ? { id: quoteForm.id } : {}),
        textTr: quoteForm.textTr,
        textEn: quoteForm.textEn,
        author: quoteForm.author,
        active: quoteForm.active,
        sortOrder: Number(quoteForm.sortOrder),
      };
      const res = await saveQuoteAction(payload);
      if (!res.ok || !res.data) {
        setToast({ kind: 'err', text: res.error ?? 'Söz kaydedilemedi.' });
        return;
      }
      const next: AdminQuoteRow = {
        id: res.data.id,
        textTr: payload.textTr.trim(),
        textEn: (payload.textEn || payload.textTr).trim(),
        author: payload.author.trim(),
        active: payload.active,
        sortOrder: payload.sortOrder,
      };
      setQuotes((prev) => {
        const exists = prev.some((q) => q.id === next.id);
        const list = exists
          ? prev.map((q) => (q.id === next.id ? next : q))
          : [...prev, next];
        return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setQuoteForm(null);
      setToast({ kind: 'ok', text: 'Söz kaydedildi ve footer güncellendi.' });
    } catch {
      setToast({ kind: 'err', text: 'Söz kaydedilemedi.' });
    } finally {
      setSavingQuote(false);
    }
  };

  const handleToggleQuote = async (row: AdminQuoteRow) => {
    setBusyId(row.id);
    try {
      const res = await toggleQuoteActiveAction(row.id, !row.active);
      if (!res.ok) {
        setToast({ kind: 'err', text: res.error ?? 'Durum güncellenemedi.' });
        return;
      }
      setQuotes((prev) =>
        prev.map((q) => (q.id === row.id ? { ...q, active: !row.active } : q))
      );
      setToast({
        kind: 'ok',
        text: !row.active ? 'Söz aktifleştirildi.' : 'Söz gizlendi.',
      });
    } catch {
      setToast({ kind: 'err', text: 'Durum güncellenemedi.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteQuote = async () => {
    if (!deleteQuoteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteQuoteAction(deleteQuoteTarget.id);
      if (!res.ok) {
        setToast({ kind: 'err', text: res.error ?? 'Söz silinemedi.' });
        return;
      }
      setQuotes((prev) => prev.filter((q) => q.id !== deleteQuoteTarget.id));
      if (quoteForm?.id === deleteQuoteTarget.id) setQuoteForm(null);
      setDeleteQuoteTarget(null);
      setToast({ kind: 'ok', text: 'Söz silindi.' });
    } catch {
      setToast({ kind: 'err', text: 'Söz silinemedi.' });
    } finally {
      setDeleting(false);
    }
  };

  // --- Terminal handlers ---
  const addCommand = () => {
    const newCmd: TerminalCustomCommand = {
      command: `cmd${commands.length + 1}`,
      descriptionTr: 'özel komut',
      descriptionEn: 'custom command',
      responseTr: 'Merhaba! Buradan eğlenceli bir çıktı dönebilirsiniz.',
      responseEn: 'Hey! Return a fun response here.',
      enabled: true,
    };
    setCommands((prev) => [...prev, newCmd]);
    setPreviewCmd(newCmd.command);
  };

  const handleSaveCommands = async () => {
    setSavingCommands(true);
    try {
      const res = await saveTerminalCommandsAction(commands);
      if (!res.ok) {
        setToast({
          kind: 'err',
          text: res.error ?? 'Terminal komutları kaydedilemedi.',
        });
        return;
      }
      setToast({
        kind: 'ok',
        text: 'Terminal komutları kaydedildi ve sitede güncellendi.',
      });
    } catch {
      setToast({ kind: 'err', text: 'Terminal komutları kaydedilemedi.' });
    } finally {
      setSavingCommands(false);
    }
  };

  // --- Side Quest handlers ---
  const handleSaveQuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questForm) return;
    setSavingQuest(true);
    const payload = {
      ...(questForm.id ? { id: questForm.id } : {}),
      slug: (questForm.slug || slugifyTr(questForm.titleTr)).trim(),
      titleTr: questForm.titleTr,
      titleEn: questForm.titleEn,
      summaryTr: questForm.summaryTr,
      summaryEn: questForm.summaryEn,
      kind: questForm.kind,
      badge: questForm.badge,
      techStack: questForm.techStack
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      linkUrl: questForm.linkUrl,
      published: questForm.published,
      sortOrder: Number(questForm.sortOrder),
    };
    try {
      const res = await saveSideQuestAction(payload);
      if (!res.ok || !res.data) {
        setToast({ kind: 'err', text: res.error ?? 'Yan görev kaydedilemedi.' });
        return;
      }
      const next: AdminSideQuestRow = {
        id: res.data.id,
        slug: res.data.slug,
        titleTr: payload.titleTr.trim(),
        titleEn: (payload.titleEn || payload.titleTr).trim(),
        summaryTr: payload.summaryTr.trim(),
        summaryEn: (payload.summaryEn || payload.summaryTr).trim(),
        kind: payload.kind,
        badge: payload.badge.trim(),
        techStack: payload.techStack,
        linkUrl: payload.linkUrl.trim(),
        published: payload.published,
        sortOrder: payload.sortOrder,
      };
      setQuests((prev) => {
        const exists = prev.some((item) => item.id === next.id);
        const list = exists
          ? prev.map((item) => (item.id === next.id ? next : item))
          : [...prev, next];
        return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setQuestForm(null);
      setToast({
        kind: 'ok',
        text: 'Side Quest kaydedildi ve sitede güncellendi.',
      });
    } catch {
      setToast({ kind: 'err', text: 'Yan görev kaydedilemedi.' });
    } finally {
      setSavingQuest(false);
    }
  };

  const handleToggleQuest = async (row: AdminSideQuestRow) => {
    setBusyId(row.id);
    try {
      const res = await toggleSideQuestPublishedAction(row.id, !row.published);
      if (!res.ok) {
        setToast({ kind: 'err', text: res.error ?? 'Durum güncellenemedi.' });
        return;
      }
      setQuests((prev) =>
        prev.map((q) =>
          q.id === row.id ? { ...q, published: !row.published } : q
        )
      );
      setToast({
        kind: 'ok',
        text: !row.published ? 'Yan görev yayınlandı.' : 'Yan görev gizlendi.',
      });
    } catch {
      setToast({ kind: 'err', text: 'Durum güncellenemedi.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteQuest = async () => {
    if (!deleteQuestTarget) return;
    setDeleting(true);
    try {
      const res = await deleteSideQuestAction(deleteQuestTarget.id);
      if (!res.ok) {
        setToast({ kind: 'err', text: res.error ?? 'Yan görev silinemedi.' });
        return;
      }
      setQuests((prev) => prev.filter((q) => q.id !== deleteQuestTarget.id));
      if (questForm?.id === deleteQuestTarget.id) setQuestForm(null);
      setDeleteQuestTarget(null);
      setToast({ kind: 'ok', text: 'Yan görev silindi.' });
    } catch {
      setToast({ kind: 'err', text: 'Yan görev silinemedi.' });
    } finally {
      setDeleting(false);
    }
  };

  const activePreviewCommand =
    commands.find((c) => c.command === previewCmd) ?? commands[0] ?? null;

  return (
    <div className="space-y-6">
      <header className="border-b border-[#f0ede6]/12 pb-5">
        <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
          {'KİŞİSELLEŞTİRME // EASTER EGGS & SIDE QUESTS'}
        </p>
        <h1 className="font-display mt-1 text-2xl font-semibold text-[#f0ede6] sm:text-3xl">
          Sözler, Terminal & Side Quests
        </h1>
        <p className="mt-1 text-xs text-[#8a8984]">
          Footer rastgele sözlerini, terminal özel komut yanıtlarını ve hobi
          odaklı Side Quests kartlarını buradan yönetin.
        </p>
      </header>

      {/* Sub-tabs */}
      <div role="tablist" className="flex flex-wrap gap-2 border-b border-[#f0ede6]/12 pb-4">
        {[
          { id: 'quotes' as const, label: `Sözler & Notlar (${quotes.length})`, icon: Quote },
          { id: 'terminal' as const, label: `Terminal Komutları (${commands.length})`, icon: Terminal },
          { id: 'sidequests' as const, label: `Side Quests (${quests.length})`, icon: Gamepad2 },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-[2px] border px-3.5 py-2 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors',
                active
                  ? 'border-[#ff4d00] bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                  : 'border-[#f0ede6]/16 bg-[#121316] text-[#8a8984] hover:border-[#f0ede6]/40 hover:text-[#f0ede6]'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: QUOTES */}
      {tab === 'quotes' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#8a8984]">
              FSEK m.6 / m.35 notu: Antik Stoacılar kamu malıdır; modern
              çevirilerde kendi özgün uyarlamalarınızı veya kısa alıntı + kaynak
              atfını (<code className="font-mono text-[#f0ede6]">author</code>)
              kullanın.
            </p>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() =>
                setQuoteForm({
                  textTr: '',
                  textEn: '',
                  author: '',
                  active: true,
                  sortOrder: quotes.length,
                })
              }
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Yeni Söz Ekle</span>
            </Button>
          </div>

          {quoteForm ? (
            <HardwareModule tone="chassis" className="p-5">
              <form onSubmit={handleSaveQuote} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="font-mono text-[11px] text-[#f0ede6] uppercase">
                    Söz / Not (TR) *
                  </label>
                  <Textarea
                    required
                    rows={2}
                    maxLength={320}
                    value={quoteForm.textTr}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, textTr: e.target.value })
                    }
                    placeholder="Örn: Yolun önündeki engel, yolun kendisi olur."
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] text-[#8a8984] uppercase">
                      Yazar / Kaynak (Atıf için önerilir)
                    </label>
                    <Input
                      maxLength={100}
                      value={quoteForm.author}
                      onChange={(e) =>
                        setQuoteForm({ ...quoteForm, author: e.target.value })
                      }
                      placeholder="Marcus Aurelius (uyarlama)"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] text-[#8a8984] uppercase">
                      Sıra No
                    </label>
                    <Input
                      type="number"
                      min={0}
                      max={10000}
                      value={quoteForm.sortOrder}
                      onChange={(e) =>
                        setQuoteForm({
                          ...quoteForm,
                          sortOrder: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>
                <details className="rounded-[2px] border border-[#f0ede6]/12 bg-[#0a0b0c]/70">
                  <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 font-mono text-[10px] text-[#8a8984] uppercase hover:text-[#f0ede6]">
                    <span>İngilizce (EN) Metin (boşsa TR kullanılır)</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </summary>
                  <div className="border-t border-[#f0ede6]/10 p-3">
                    <Textarea
                      rows={2}
                      maxLength={320}
                      value={quoteForm.textEn}
                      onChange={(e) =>
                        setQuoteForm({ ...quoteForm, textEn: e.target.value })
                      }
                      placeholder="Optional English quote..."
                    />
                  </div>
                </details>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#f0ede6]">
                    <input
                      type="checkbox"
                      checked={quoteForm.active}
                      onChange={(e) =>
                        setQuoteForm({ ...quoteForm, active: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#ff4d00]"
                    />
                    <span>Aktif (footer’da gösterilebilir)</span>
                  </label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setQuoteForm(null)}
                    >
                      İptal
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={savingQuote}
                    >
                      {savingQuote ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : null}
                      <span>Kaydet</span>
                    </Button>
                  </div>
                </div>
              </form>
            </HardwareModule>
          ) : null}

          {quotes.length === 0 ? (
            <EmptyState
              code="QUOTES // 0"
              icon={Quote}
              title="Henüz söz eklenmemiş"
              description="Footer’da her yüklenişte rastgele görünecek ilk Stoacı söz veya geliştirici notunu ekleyin."
            />
          ) : (
            <div className="divide-y divide-[#f0ede6]/12 border-y border-[#f0ede6]/12">
              {quotes.map((row) => (
                <div
                  key={row.id}
                  className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] text-[#ff4d00]">
                        {`${String(row.sortOrder).padStart(2, '0')} //`}
                      </span>
                      <Badge variant={row.active ? 'signal' : 'default'}>
                        {row.active ? 'Aktif' : 'Gizli'}
                      </Badge>
                      {row.author ? (
                        <span className="font-mono text-[10px] text-[#8a8984]">
                          — {row.author}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-sm text-[#f0ede6]">“{row.textTr}”</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setQuoteForm({
                          id: row.id,
                          textTr: row.textTr,
                          textEn: row.textEn,
                          author: row.author,
                          active: row.active,
                          sortOrder: row.sortOrder,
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
                      disabled={busyId === row.id}
                      onClick={() => void handleToggleQuote(row)}
                    >
                      {row.active ? (
                        <EyeOff className="h-3 w-3" />
                      ) : (
                        <Eye className="h-3 w-3" />
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={busyId === row.id}
                      onClick={() => setDeleteQuoteTarget(row)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[#ff4d00]" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 2: TERMINAL COMMANDS */}
      {tab === 'terminal' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#8a8984]">
              <code className="font-mono text-[#f0ede6]">whoami</code>,{' '}
              <code className="font-mono text-[#f0ede6]">history</code>,{' '}
              <code className="font-mono text-[#f0ede6]">game</code> ve yeni
              ekleyeceğiniz komutların yanıtlarını düzenleyin. Sistem komutları (
              help, ls, cd, chat, perf, mascots, clear, exit) korunur.
            </p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={addCommand}>
                <Plus className="h-3.5 w-3.5" />
                <span>Komut Ekle</span>
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={savingCommands}
                onClick={() => void handleSaveCommands()}
              >
                {savingCommands ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>Komutları Kaydet</span>
              </Button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {commands.map((cmd, idx) => (
                <HardwareModule key={idx} tone="chassis" className="space-y-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#ff4d00]">$</span>
                      <Input
                        aria-label="Komut adı"
                        value={cmd.command}
                        onChange={(e) => {
                          const val = e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9_-]/g, '');
                          setCommands((prev) =>
                            prev.map((c, i) =>
                              i === idx ? { ...c, command: val } : c
                            )
                          );
                          setPreviewCmd(val);
                        }}
                        className="h-8 w-36 font-mono text-xs"
                        placeholder="komut"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] text-[#8a8984] uppercase">
                        <input
                          type="checkbox"
                          checked={cmd.enabled}
                          onChange={(e) =>
                            setCommands((prev) =>
                              prev.map((c, i) =>
                                i === idx
                                  ? { ...c, enabled: e.target.checked }
                                  : c
                              )
                            )
                          }
                          className="h-3.5 w-3.5 accent-[#ff4d00]"
                        />
                        <span>Aktif</span>
                      </label>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewCmd(cmd.command)}
                        className="font-mono text-[10px] text-[#8a8984] uppercase hover:text-[#ff4d00]"
                      >
                        Önizle
                      </button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setCommands((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5 text-[#ff4d00]" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      aria-label="Komut açıklaması (TR)"
                      value={cmd.descriptionTr}
                      onChange={(e) =>
                        setCommands((prev) =>
                          prev.map((c, i) =>
                            i === idx
                              ? { ...c, descriptionTr: e.target.value }
                              : c
                          )
                        )
                      }
                      placeholder="help listesinde açıklama (TR)"
                    />
                    <Input
                      aria-label="Komut açıklaması (EN)"
                      value={cmd.descriptionEn}
                      onChange={(e) =>
                        setCommands((prev) =>
                          prev.map((c, i) =>
                            i === idx
                              ? { ...c, descriptionEn: e.target.value }
                              : c
                          )
                        )
                      }
                      placeholder="help description (EN, optional)"
                    />
                  </div>

                  <Textarea
                    rows={3}
                    maxLength={1500}
                    value={cmd.responseTr}
                    onChange={(e) =>
                      setCommands((prev) =>
                        prev.map((c, i) =>
                          i === idx ? { ...c, responseTr: e.target.value } : c
                        )
                      )
                    }
                    className="font-mono text-xs"
                    placeholder="Türkçe terminal çıktısı (düz metin)..."
                  />

                  <details className="rounded-[2px] border border-[#f0ede6]/12 bg-[#0a0b0c]/70">
                    <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-1.5 font-mono text-[10px] text-[#8a8984] uppercase hover:text-[#f0ede6]">
                      <span>İngilizce (EN) Yanıt (boşsa TR kullanılır)</span>
                      <ChevronDown className="h-3.5 w-3.5" />
                    </summary>
                    <div className="border-t border-[#f0ede6]/10 p-2.5">
                      <Textarea
                        rows={3}
                        maxLength={1500}
                        value={cmd.responseEn}
                        onChange={(e) =>
                          setCommands((prev) =>
                            prev.map((c, i) =>
                              i === idx
                                ? { ...c, responseEn: e.target.value }
                                : c
                            )
                          )
                        }
                        className="font-mono text-xs"
                        placeholder="Optional English terminal output..."
                      />
                    </div>
                  </details>
                </HardwareModule>
              ))}
            </div>

            <div className="lg:col-span-4">
              <HardwareModule
                tone="chassis"
                className="sticky top-24 overflow-hidden border-[#f0ede6]/20"
              >
                <div className="flex items-center gap-2 border-b border-[#f0ede6]/12 bg-[#121316] px-4 py-2.5 font-mono text-[10px] tracking-[0.14em] text-[#f0ede6] uppercase">
                  <Terminal className="h-3.5 w-3.5 text-[#ff4d00]" />
                  <span>Canlı Önizleme</span>
                </div>
                <div className="space-y-2 bg-[#0a0b0c] p-4 font-mono text-xs leading-relaxed">
                  <p className="text-[#ff4d00]">
                    $ {activePreviewCommand?.command ?? 'whoami'}
                  </p>
                  <pre className="whitespace-pre-wrap text-[#f0ede6]/88">
                    {activePreviewCommand?.responseTr ||
                      'Önizlenecek komut yok.'}
                  </pre>
                </div>
              </HardwareModule>
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 3: SIDE QUESTS */}
      {tab === 'sidequests' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#8a8984]">
              Ticari/SaaS projelerinden ayrı olarak ana sayfada listelenen oyun
              sunucusu scriptleri, mod denemeleri ve küçük deneyler.
            </p>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                setQuestSlugTouched(false);
                setQuestForm({
                  slug: '',
                  titleTr: '',
                  titleEn: '',
                  summaryTr: '',
                  summaryEn: '',
                  kind: 'MOD',
                  badge: 'WIP',
                  techStack: '',
                  linkUrl: '',
                  published: true,
                  sortOrder: quests.length,
                });
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Yeni Side Quest</span>
            </Button>
          </div>

          {questForm ? (
            <HardwareModule tone="chassis" className="p-5">
              <form onSubmit={handleSaveQuest} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="font-mono text-[11px] text-[#f0ede6] uppercase">
                      Başlık (TR) *
                    </label>
                    <Input
                      required
                      value={questForm.titleTr}
                      onChange={(e) => {
                        const val = e.target.value;
                        setQuestForm((prev) =>
                          prev
                            ? {
                                ...prev,
                                titleTr: val,
                                ...(!prev.id && !questSlugTouched
                                  ? { slug: slugifyTr(val) }
                                  : {}),
                              }
                            : prev
                        );
                      }}
                      placeholder="Örn: Zomboid Sunucu Watchdog"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-mono text-[11px] text-[#f0ede6] uppercase">
                      Tür
                    </label>
                    <select
                      value={questForm.kind}
                      onChange={(e) =>
                        setQuestForm({
                          ...questForm,
                          kind: e.target.value as SideQuestKind,
                        })
                      }
                      className="h-10 w-full rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] px-3 text-sm text-[#f0ede6] focus:border-[#ff4d00] focus:outline-none"
                    >
                      {SIDE_QUEST_KINDS.map((k) => (
                        <option key={k.value} value={k.value}>
                          {k.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[11px] text-[#f0ede6] uppercase">
                    Kısa Açıklama (TR) *
                  </label>
                  <Textarea
                    required
                    rows={3}
                    maxLength={500}
                    value={questForm.summaryTr}
                    onChange={(e) =>
                      setQuestForm({ ...questForm, summaryTr: e.target.value })
                    }
                    placeholder="Ne yapıyor, neden kurcaladınız?"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] text-[#8a8984] uppercase">
                      Sticker / Rozet
                    </label>
                    <Input
                      maxLength={32}
                      value={questForm.badge}
                      onChange={(e) =>
                        setQuestForm({ ...questForm, badge: e.target.value })
                      }
                      placeholder="WIP / Self-hosted / v1.2"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] text-[#8a8984] uppercase">
                      Teknolojiler (virgüllü)
                    </label>
                    <Input
                      value={questForm.techStack}
                      onChange={(e) =>
                        setQuestForm({
                          ...questForm,
                          techStack: e.target.value,
                        })
                      }
                      placeholder="Bash, Docker, Lua"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] text-[#8a8984] uppercase">
                      Sıra No
                    </label>
                    <Input
                      type="number"
                      min={0}
                      max={10000}
                      value={questForm.sortOrder}
                      onChange={(e) =>
                        setQuestForm({
                          ...questForm,
                          sortOrder: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] text-[#8a8984] uppercase">
                      Slug
                    </label>
                    <Input
                      value={questForm.slug}
                      onChange={(e) => {
                        setQuestSlugTouched(true);
                        setQuestForm({ ...questForm, slug: e.target.value });
                      }}
                      placeholder="zomboid-watchdog"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-mono text-[10px] text-[#8a8984] uppercase">
                      Dış Link (https:// opsiyonel)
                    </label>
                    <Input
                      value={questForm.linkUrl}
                      onChange={(e) =>
                        setQuestForm({ ...questForm, linkUrl: e.target.value })
                      }
                      placeholder="https://github.com/cankoroot/..."
                    />
                  </div>
                </div>

                <details className="rounded-[2px] border border-[#f0ede6]/12 bg-[#0a0b0c]/70">
                  <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 font-mono text-[10px] text-[#8a8984] uppercase hover:text-[#f0ede6]">
                    <span>İngilizce (EN) Alanlar (boşsa TR kullanılır)</span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </summary>
                  <div className="space-y-3 border-t border-[#f0ede6]/10 p-3">
                    <Input
                      aria-label="English title"
                      value={questForm.titleEn}
                      onChange={(e) =>
                        setQuestForm({ ...questForm, titleEn: e.target.value })
                      }
                      placeholder="English title (optional)"
                    />
                    <Textarea
                      aria-label="English summary"
                      rows={2}
                      value={questForm.summaryEn}
                      onChange={(e) =>
                        setQuestForm({
                          ...questForm,
                          summaryEn: e.target.value,
                        })
                      }
                      placeholder="English summary (optional)"
                    />
                  </div>
                </details>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#f0ede6]">
                    <input
                      type="checkbox"
                      checked={questForm.published}
                      onChange={(e) =>
                        setQuestForm({
                          ...questForm,
                          published: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-[#ff4d00]"
                    />
                    <span>Yayında (ana sayfada göster)</span>
                  </label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setQuestForm(null)}
                    >
                      İptal
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={savingQuest}
                    >
                      {savingQuest ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : null}
                      <span>Kaydet</span>
                    </Button>
                  </div>
                </div>
              </form>
            </HardwareModule>
          ) : null}

          {quests.length === 0 ? (
            <EmptyState
              code="SIDEQUESTS // 0"
              icon={Gamepad2}
              title="Henüz Side Quest eklenmemiş"
              description="Oyun sunucusu scriptleri ve mod denemelerinizi ekleyerek ana sayfada sergileyin."
            />
          ) : (
            <div className="divide-y divide-[#f0ede6]/12 border-y border-[#f0ede6]/12">
              {quests.map((row) => (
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
                        {row.published ? 'Yayında' : 'Gizli'}
                      </Badge>
                      <Badge variant="bone">{row.kind}</Badge>
                      {row.badge ? (
                        <span className="font-mono text-[10px] text-[#ffd400]">
                          [{row.badge}]
                        </span>
                      ) : null}
                    </div>
                    <p className="line-clamp-1 text-xs text-[#8a8984]">
                      {row.summaryTr}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setQuestSlugTouched(true);
                        setQuestForm({
                          id: row.id,
                          slug: row.slug,
                          titleTr: row.titleTr,
                          titleEn: row.titleEn,
                          summaryTr: row.summaryTr,
                          summaryEn: row.summaryEn,
                          kind: row.kind,
                          badge: row.badge,
                          techStack: row.techStack.join(', '),
                          linkUrl: row.linkUrl,
                          published: row.published,
                          sortOrder: row.sortOrder,
                        });
                      }}
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Düzenle</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busyId === row.id}
                      onClick={() => void handleToggleQuest(row)}
                    >
                      {row.published ? (
                        <EyeOff className="h-3 w-3" />
                      ) : (
                        <Eye className="h-3 w-3" />
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={busyId === row.id}
                      onClick={() => setDeleteQuestTarget(row)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[#ff4d00]" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      <AdminConfirmDialog
        open={Boolean(deleteQuoteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteQuoteTarget(null);
        }}
        title="Sözü silmek istediğinize emin misiniz?"
        description={
          deleteQuoteTarget
            ? `“${deleteQuoteTarget.textTr}” kalıcı olarak silinecek.`
            : ''
        }
        confirmLabel="Kalıcı Sil"
        cancelLabel="İptal"
        pending={deleting}
        onConfirm={handleDeleteQuote}
      />

      <AdminConfirmDialog
        open={Boolean(deleteQuestTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteQuestTarget(null);
        }}
        title="Side Quest kaydını silmek istediğinize emin misiniz?"
        description={
          deleteQuestTarget
            ? `“${deleteQuestTarget.titleTr}” kalıcı olarak silinecek.`
            : ''
        }
        confirmLabel="Kalıcı Sil"
        cancelLabel="İptal"
        pending={deleting}
        onConfirm={handleDeleteQuest}
      />

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
