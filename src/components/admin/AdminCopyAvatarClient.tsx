'use client';

import * as React from 'react';
import { ChevronDown, Loader2, RotateCcw, Save, Sparkles } from 'lucide-react';
import { saveSiteCopyAndAvatarAction } from '@/actions/admin';
import { HeroAvatar } from '@/components/home/HeroAvatar';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { Input, Textarea } from '@/components/ui/input';
import { getDictionary } from '@/lib/i18n';
import type { CopyOverrideKey, CopyOverrides } from '@/types/content';
import { AdminToast, type AdminToastState } from './AdminToast';

interface FieldSpec {
  key: CopyOverrideKey;
  label: string;
  multiline?: boolean;
  defaultTr: string;
  defaultEn: string;
}

const trDict = getDictionary('tr');
const enDict = getDictionary('en');

const COPY_GROUPS: Array<{ title: string; description: string; fields: FieldSpec[] }> = [
  {
    title: 'Hero Alanı',
    description: 'Ana sayfanın açılış ekranındaki başlık, alt metin ve butonlar.',
    fields: [
      {
        key: 'hero.eyebrow',
        label: 'Üst Etiket (Eyebrow)',
        defaultTr: trDict.hero.eyebrow,
        defaultEn: enDict.hero.eyebrow,
      },
      {
        key: 'hero.titleLine1',
        label: 'Ana Başlık (Satır 1)',
        defaultTr: trDict.hero.titleLine1,
        defaultEn: enDict.hero.titleLine1,
      },
      {
        key: 'hero.titleLine2',
        label: 'Ana Başlık (Satır 2)',
        defaultTr: trDict.hero.titleLine2,
        defaultEn: enDict.hero.titleLine2,
      },
      {
        key: 'hero.subtitle',
        label: 'Hero Alt Başlığı',
        multiline: true,
        defaultTr: trDict.hero.subtitle,
        defaultEn: enDict.hero.subtitle,
      },
      {
        key: 'hero.primaryCta',
        label: 'Birincil Buton',
        defaultTr: trDict.hero.primaryCta,
        defaultEn: enDict.hero.primaryCta,
      },
      {
        key: 'hero.secondaryCta',
        label: 'İkincil Buton',
        defaultTr: trDict.hero.secondaryCta,
        defaultEn: enDict.hero.secondaryCta,
      },
      {
        key: 'hero.scrollHint',
        label: 'Kaydırma İpucu',
        defaultTr: trDict.hero.scrollHint,
        defaultEn: enDict.hero.scrollHint,
      },
    ],
  },
  {
    title: 'whoami (Ben Kimim) Bloğu',
    description: 'Ana sayfada Şu An şeridinin hemen üstünde avatarla birlikte görünen kişisel tanıtım bloğu.',
    fields: [
      {
        key: 'whoami.title',
        label: 'Başlık',
        defaultTr: trDict.whoami.title,
        defaultEn: enDict.whoami.title,
      },
      {
        key: 'whoami.body',
        label: 'Tanıtım Metni',
        multiline: true,
        defaultTr: trDict.whoami.body,
        defaultEn: enDict.whoami.body,
      },
    ],
  },
  {
    title: 'Bölüm Başlıkları',
    description: 'Ana sayfa ve arşiv bölümlerinin başlık ve alt açıklamaları.',
    fields: [
      {
        key: 'about.title',
        label: 'Profil Başlığı',
        defaultTr: trDict.about.title,
        defaultEn: enDict.about.title,
      },
      {
        key: 'about.lead',
        label: 'Profil Giriş Cümlesi',
        multiline: true,
        defaultTr: trDict.about.lead,
        defaultEn: enDict.about.lead,
      },
      {
        key: 'projects.title',
        label: 'Projeler Başlığı',
        defaultTr: trDict.projects.title,
        defaultEn: enDict.projects.title,
      },
      {
        key: 'projects.description',
        label: 'Projeler Açıklaması',
        multiline: true,
        defaultTr: trDict.projects.description,
        defaultEn: enDict.projects.description,
      },
      {
        key: 'sideQuests.title',
        label: 'Side Quests Başlığı',
        defaultTr: trDict.sideQuests.title,
        defaultEn: enDict.sideQuests.title,
      },
      {
        key: 'sideQuests.description',
        label: 'Side Quests Açıklaması',
        multiline: true,
        defaultTr: trDict.sideQuests.description,
        defaultEn: enDict.sideQuests.description,
      },
      {
        key: 'blog.title',
        label: 'Yazılar Başlığı',
        defaultTr: trDict.blog.title,
        defaultEn: enDict.blog.title,
      },
      {
        key: 'blog.description',
        label: 'Yazılar Açıklaması',
        multiline: true,
        defaultTr: trDict.blog.description,
        defaultEn: enDict.blog.description,
      },
      {
        key: 'changelog.title',
        label: 'Günlük Başlığı',
        defaultTr: trDict.changelog.title,
        defaultEn: enDict.changelog.title,
      },
      {
        key: 'changelog.description',
        label: 'Günlük Açıklaması',
        multiline: true,
        defaultTr: trDict.changelog.description,
        defaultEn: enDict.changelog.description,
      },
      {
        key: 'contact.title',
        label: 'İletişim Başlığı',
        defaultTr: trDict.contact.title,
        defaultEn: enDict.contact.title,
      },
      {
        key: 'contact.description',
        label: 'İletişim Açıklaması',
        multiline: true,
        defaultTr: trDict.contact.description,
        defaultEn: enDict.contact.description,
      },
    ],
  },
  {
    title: 'Butonlar & Boş Durum Mesajları',
    description: 'Liste geçiş linkleri, form butonu ve içerik yokken gösterilen metinler.',
    fields: [
      {
        key: 'projects.viewAll',
        label: 'Projeler "Tümünü Gör"',
        defaultTr: trDict.projects.viewAll,
        defaultEn: enDict.projects.viewAll,
      },
      {
        key: 'projects.emptyState',
        label: 'Projeler Boş Durum',
        defaultTr: trDict.projects.emptyState,
        defaultEn: enDict.projects.emptyState,
      },
      {
        key: 'blog.viewAll',
        label: 'Yazılar "Tümünü Gör"',
        defaultTr: trDict.blog.viewAll,
        defaultEn: enDict.blog.viewAll,
      },
      {
        key: 'blog.emptyState',
        label: 'Yazılar Boş Durum',
        defaultTr: trDict.blog.emptyState,
        defaultEn: enDict.blog.emptyState,
      },
      {
        key: 'changelog.viewAll',
        label: 'Günlük "Tümünü Gör"',
        defaultTr: trDict.changelog.viewAll,
        defaultEn: enDict.changelog.viewAll,
      },
      {
        key: 'changelog.emptyState',
        label: 'Günlük Boş Durum',
        defaultTr: trDict.changelog.emptyState,
        defaultEn: enDict.changelog.emptyState,
      },
      {
        key: 'sideQuests.emptyState',
        label: 'Side Quests Boş Durum',
        defaultTr: trDict.sideQuests.emptyState,
        defaultEn: enDict.sideQuests.emptyState,
      },
      {
        key: 'contact.form.submitIdle',
        label: 'İletişim Formu Gönder Butonu',
        defaultTr: trDict.contact.form.submitIdle,
        defaultEn: enDict.contact.form.submitIdle,
      },
    ],
  },
];

export function AdminCopyAvatarClient({
  initialCopyOverrides,
  initialAvatarPath,
  initialTooltipTr,
  initialTooltipEn,
}: {
  initialCopyOverrides: CopyOverrides;
  initialAvatarPath: string;
  initialTooltipTr: string;
  initialTooltipEn: string;
}) {
  const [trOverrides, setTrOverrides] = React.useState<
    Partial<Record<CopyOverrideKey, string>>
  >(initialCopyOverrides.tr ?? {});
  const [enOverrides, setEnOverrides] = React.useState<
    Partial<Record<CopyOverrideKey, string>>
  >(initialCopyOverrides.en ?? {});
  const [avatarPath, setAvatarPath] = React.useState(initialAvatarPath);
  const [tooltipTr, setTooltipTr] = React.useState(initialTooltipTr);
  const [tooltipEn, setTooltipEn] = React.useState(initialTooltipEn);
  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState<AdminToastState | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveSiteCopyAndAvatarAction({
        copyOverrides: {
          tr: trOverrides,
          en: enOverrides,
        },
        avatarPath: avatarPath.trim(),
        avatarTooltipTr: tooltipTr,
        avatarTooltipEn: tooltipEn,
      });
      if (!res.ok) {
        setToast({
          kind: 'err',
          text: res.error ?? 'Ayarlar kaydedilemedi.',
        });
        return;
      }
      setToast({
        kind: 'ok',
        text: 'Metinler ve avatar ayarları kaydedildi; ön yüz güncellendi.',
      });
    } catch {
      setToast({ kind: 'err', text: 'Ayarlar kaydedilemedi.' });
    } finally {
      setSaving(false);
    }
  };

  const handleResetCopy = () => {
    setTrOverrides({});
    setEnOverrides({});
    setToast({
      kind: 'ok',
      text: 'Metin alanları sıfırlandı. Değişikliği uygulamak için Kaydet butonuna basın.',
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f0ede6]/12 pb-5">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
            {'KİŞİSELLEŞTİRME // COPY & AVATAR'}
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-[#f0ede6] sm:text-3xl">
            Metinler / Copy & Avatar
          </h1>
          <p className="mt-1 text-xs text-[#8a8984]">
            Boş bırakılan alanlarda sözlükteki samimi varsayılan metinler
            kullanılır. Kaydettiğinizde TR ve EN sayfalar anında yenilenir.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetCopy}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Varsayılanlara Sıfırla</span>
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>Kaydet ve Yayınla</span>
          </Button>
        </div>
      </header>

      {/* Avatar Settings */}
      <HardwareModule tone="chassis" className="space-y-5 p-6">
        <div className="flex items-center gap-2 border-b border-[#f0ede6]/10 pb-3">
          <Sparkles className="h-4 w-4 text-[#ff4d00]" />
          <h2 className="font-display text-lg font-semibold text-[#f0ede6]">
            Hero Pixel-Art Avatar & Hover Tepkisi
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex flex-col items-center gap-2 rounded-[2px] border border-[#f0ede6]/12 bg-[#0a0b0c] p-5">
            <HeroAvatar
              avatarPath={avatarPath.trim() || null}
              tooltip={tooltipTr || 'Selam!'}
              alt="Avatar önizleme"
            />
            <span className="font-mono text-[10px] text-[#8a8984] uppercase">
              Hover Önizleme
            </span>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="avatar-path"
                className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
              >
                Avatar Görsel Yolu veya URL
              </label>
              <Input
                id="avatar-path"
                value={avatarPath}
                onChange={(e) => setAvatarPath(e.target.value)}
                placeholder="/avatar.png"
              />
              <p className="text-[11px] text-[#8a8984]">
                Şeffaf arka planlı PNG/WebP dosyanızı{' '}
                <code className="font-mono text-[#f0ede6]">
                  public/avatar.png
                </code>{' '}
                veya{' '}
                <code className="font-mono text-[#f0ede6]">
                  public/avatar/*.png
                </code>{' '}
                konumuna bırakabilirsiniz. Dosya yoksa otomatik pixel-art
                fallback gösterilir (.svg engellenir).
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="avatar-tooltip-tr"
                className="font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
              >
                Hover Baloncuk Mesajı (TR)
              </label>
              <Input
                id="avatar-tooltip-tr"
                maxLength={160}
                value={tooltipTr}
                onChange={(e) => setTooltipTr(e.target.value)}
                placeholder="Selam! Kahve tazeliyorum, kodlara göz at."
              />
            </div>

            <details className="rounded-[2px] border border-[#f0ede6]/12 bg-[#0a0b0c]/70">
              <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-[#8a8984] uppercase hover:text-[#f0ede6]">
                <span>İngilizce Tooltip (boşsa TR kullanılır)</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </summary>
              <div className="border-t border-[#f0ede6]/10 p-3">
                <Input
                  aria-label="English avatar tooltip"
                  maxLength={160}
                  value={tooltipEn}
                  onChange={(e) => setTooltipEn(e.target.value)}
                  placeholder="Hey! Refilling coffee — feel free to poke around."
                />
              </div>
            </details>
          </div>
        </div>
      </HardwareModule>

      {/* Grouped Microcopy Fields */}
      {COPY_GROUPS.map((group) => (
        <HardwareModule key={group.title} tone="chassis" className="space-y-5 p-6">
          <div className="border-b border-[#f0ede6]/10 pb-3">
            <h2 className="font-display text-lg font-semibold text-[#f0ede6]">
              {group.title}
            </h2>
            <p className="mt-1 text-xs text-[#8a8984]">{group.description}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {group.fields.map((field) => {
              const id = `copy-tr-${field.key}`;
              const val = trOverrides[field.key] ?? '';
              return (
                <div
                  key={field.key}
                  className={field.multiline ? 'space-y-1.5 md:col-span-2' : 'space-y-1.5'}
                >
                  <label
                    htmlFor={id}
                    className="flex items-center justify-between gap-2 font-mono text-[11px] font-medium text-[#f0ede6] uppercase"
                  >
                    <span>{field.label}</span>
                    <span className="text-[9px] text-[#8a8984] lowercase">
                      {field.key}
                    </span>
                  </label>
                  {field.multiline ? (
                    <Textarea
                      id={id}
                      rows={2}
                      maxLength={400}
                      value={val}
                      onChange={(e) =>
                        setTrOverrides((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }))
                      }
                      placeholder={`Varsayılan: ${field.defaultTr}`}
                    />
                  ) : (
                    <Input
                      id={id}
                      maxLength={400}
                      value={val}
                      onChange={(e) =>
                        setTrOverrides((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }))
                      }
                      placeholder={`Varsayılan: ${field.defaultTr}`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <details className="group rounded-[2px] border border-[#f0ede6]/12 bg-[#0a0b0c]/70">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 font-mono text-[10px] tracking-[0.12em] text-[#8a8984] uppercase hover:text-[#f0ede6]">
              <span>İngilizce (EN) Çeviri Override Alanları (opsiyonel)</span>
              <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
            </summary>
            <div className="grid gap-4 border-t border-[#f0ede6]/10 p-4 md:grid-cols-2">
              {group.fields.map((field) => {
                const id = `copy-en-${field.key}`;
                const val = enOverrides[field.key] ?? '';
                return (
                  <div
                    key={field.key}
                    className={field.multiline ? 'space-y-1.5 md:col-span-2' : 'space-y-1.5'}
                  >
                    <label
                      htmlFor={id}
                      className="font-mono text-[10px] text-[#8a8984] uppercase"
                    >
                      {field.label} (EN)
                    </label>
                    {field.multiline ? (
                      <Textarea
                        id={id}
                        rows={2}
                        maxLength={400}
                        value={val}
                        onChange={(e) =>
                          setEnOverrides((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                        placeholder={`Default: ${field.defaultEn}`}
                      />
                    ) : (
                      <Input
                        id={id}
                        maxLength={400}
                        value={val}
                        onChange={(e) =>
                          setEnOverrides((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                        placeholder={`Default: ${field.defaultEn}`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </details>
        </HardwareModule>
      ))}

      <div className="flex justify-end">
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>Tüm Metinleri Kaydet</span>
        </Button>
      </div>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </form>
  );
}
