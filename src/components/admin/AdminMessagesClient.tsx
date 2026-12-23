'use client';

import * as React from 'react';
import { Archive, Mail, MailOpen, Trash2 } from 'lucide-react';
import {
  deleteContactMessageAction,
  updateContactMessageStatusAction,
} from '@/actions/admin';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import { HardwareModule } from '@/components/ui/hardware-module';
import { cn, formatDate } from '@/lib/utils';
import type { MessageStatus } from '@/types/content';
import { AdminConfirmDialog } from './AdminConfirmDialog';
import { AdminToast, type AdminToastState } from './AdminToast';

export interface AdminMessageRow {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: MessageStatus;
  policyVersion: string;
  crossBorderConsent: boolean;
  expiresAt: string;
  createdAt: string;
}

const FILTER_LABELS: Record<'ALL' | MessageStatus, string> = {
  ALL: 'Tümü',
  NEW: 'Yeni',
  READ: 'Okundu',
  ARCHIVED: 'Arşiv',
};

export function AdminMessagesClient({
  initialMessages,
}: {
  initialMessages: AdminMessageRow[];
}) {
  const [rows, setRows] = React.useState(initialMessages);
  const [filter, setFilter] = React.useState<'ALL' | MessageStatus>('ALL');
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [toast, setToast] = React.useState<AdminToastState | null>(null);

  const filtered = rows.filter(
    (row) => filter === 'ALL' || row.status === filter
  );

  const handleStatus = async (id: string, next: MessageStatus) => {
    setPendingId(id);
    try {
      const res = await updateContactMessageStatusAction(id, next);
      if (!res.ok) {
        setToast({ kind: 'err', text: 'Mesaj durumu güncellenemedi.' });
        return;
      }
      setRows((prev) =>
        prev.map((row) => (row.id === id ? { ...row, status: next } : row))
      );
      setToast({ kind: 'ok', text: 'Mesaj durumu güncellendi.' });
    } catch {
      setToast({ kind: 'err', text: 'Mesaj durumu güncellenemedi.' });
    } finally {
      setPendingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    setDeleting(true);
    try {
      const res = await deleteContactMessageAction(deleteTargetId);
      if (!res.ok) {
        setToast({ kind: 'err', text: 'Mesaj silinirken bir hata oluştu.' });
        return;
      }
      setRows((prev) => prev.filter((row) => row.id !== deleteTargetId));
      setDeleteTargetId(null);
      setToast({ kind: 'ok', text: 'Mesaj kalıcı olarak silindi.' });
    } catch {
      setToast({ kind: 'err', text: 'Mesaj silinirken bir hata oluştu.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f0ede6]/12 pb-5">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
            {'İLETİŞİM // MESAJ KUTUSU (KVKK)'}
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-[#f0ede6] sm:text-3xl">
            Mesajlar ({rows.length})
          </h1>
          <p className="mt-1 text-xs text-[#8a8984]">
            İletişim formundan gelen mesajlar düz metin olarak gösterilir; 365 gün
            sonunda veya aşağıdaki silme adımıyla kalıcı olarak imha edilir.
          </p>
        </div>

        <div className="inline-flex rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] p-0.5 font-mono text-[10px]">
          {(['ALL', 'NEW', 'READ', 'ARCHIVED'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={cn(
                'rounded-[1px] px-2.5 py-1 uppercase transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ff4d00]',
                filter === tab
                  ? 'bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                  : 'text-[#8a8984] hover:text-[#f0ede6]'
              )}
            >
              {FILTER_LABELS[tab]}
            </button>
          ))}
        </div>
      </header>

      {filtered.length === 0 ? (
        <EmptyState
          code="INBOX // 0"
          icon={Mail}
          title={
            rows.length === 0
              ? 'Gelen kutusu henüz boş'
              : 'Bu filtrede mesaj bulunmuyor'
          }
          description="Sitedeki klasik iletişim formundan gönderilen yeni mesajlar KVKK meta verileriyle birlikte burada listelenir."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((msg) => {
            const busy = pendingId === msg.id;
            return (
              <HardwareModule key={msg.id} tone="chassis" className="space-y-4 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#f0ede6]/10 pb-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          msg.status === 'NEW'
                            ? 'signal'
                            : msg.status === 'READ'
                              ? 'bone'
                              : 'default'
                        }
                      >
                        {FILTER_LABELS[msg.status]}
                      </Badge>
                      <span className="font-display text-sm font-semibold text-[#f0ede6]">
                        {msg.name}
                      </span>
                      <span className="font-mono text-xs text-[#8a8984]">
                        {msg.email}
                      </span>
                    </div>
                    {msg.subject ? (
                      <p className="text-xs font-medium text-[#f0ede6]/90">
                        {msg.subject}
                      </p>
                    ) : null}
                  </div>

                  <time className="font-mono text-[10px] text-[#8a8984]">
                    {formatDate(msg.createdAt, 'tr')}
                  </time>
                </div>

                {/* Strictly plain React text node — zero HTML/Markdown parsing */}
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[#f0ede6]/88">
                  {msg.message}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f0ede6]/10 pt-3">
                  <div className="flex flex-wrap gap-3 font-mono text-[10px] text-[#8a8984]">
                    <span>{`KVKK: ${msg.policyVersion}`}</span>
                    <span>
                      {`Yurt Dışı Rıza: ${msg.crossBorderConsent ? 'EVET' : 'HAYIR'}`}
                    </span>
                    <span>{`İmha: ${formatDate(msg.expiresAt, 'tr')}`}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {msg.status !== 'NEW' ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => void handleStatus(msg.id, 'NEW')}
                      >
                        Yeni Olarak İşaretle
                      </Button>
                    ) : null}
                    {msg.status !== 'READ' ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => void handleStatus(msg.id, 'READ')}
                      >
                        <MailOpen className="h-3 w-3" />
                        <span>Okundu</span>
                      </Button>
                    ) : null}
                    {msg.status !== 'ARCHIVED' ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => void handleStatus(msg.id, 'ARCHIVED')}
                      >
                        <Archive className="h-3 w-3" />
                        <span>Arşivle</span>
                      </Button>
                    ) : null}

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => setDeleteTargetId(msg.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[#ff4d00]" />
                      <span>Sil</span>
                    </Button>
                  </div>
                </div>
              </HardwareModule>
            );
          })}
        </div>
      )}

      <AdminConfirmDialog
        open={Boolean(deleteTargetId)}
        onOpenChange={(open) => {
          if (!open) setDeleteTargetId(null);
        }}
        title="Mesajı kalıcı olarak sil"
        description="Bu işlem KVKK m.7 imha talebine karşılık gelir ve geri alınamaz. İletişim kaydı veritabanından tamamen silinecektir."
        confirmLabel="Kalıcı Sil (KVKK m.7)"
        cancelLabel="İptal"
        pending={deleting}
        onConfirm={handleConfirmDelete}
      />

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
