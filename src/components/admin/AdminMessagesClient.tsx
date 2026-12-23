'use client';

import * as React from 'react';
import { Archive, Check, MailOpen, Trash2 } from 'lucide-react';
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

export function AdminMessagesClient({
  initialMessages,
}: {
  initialMessages: AdminMessageRow[];
}) {
  const [rows, setRows] = React.useState(initialMessages);
  const [filter, setFilter] = React.useState<'ALL' | MessageStatus>('ALL');
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(
    null
  );
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const filtered = rows.filter(
    (row) => filter === 'ALL' || row.status === filter
  );

  const handleStatus = async (id: string, next: MessageStatus) => {
    setFeedback(null);
    const res = await updateContactMessageStatusAction(id, next);
    if (!res.ok) {
      setFeedback(res.error ?? 'Durum güncellenemedi.');
      return;
    }
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, status: next } : row))
    );
  };

  const handleDelete = async (id: string) => {
    setFeedback(null);
    const res = await deleteContactMessageAction(id);
    if (!res.ok) {
      setFeedback(res.error ?? 'Kalıcı silme başarısız.');
      return;
    }
    setRows((prev) => prev.filter((row) => row.id !== id));
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f0ede6]/12 pb-5">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
            {'ADMIN // İLETİŞİM MESAJLARI (KVKK)'}
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-[#f0ede6] sm:text-3xl">
            Mesajlar ({rows.length})
          </h1>
        </div>

        <div className="inline-flex rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] p-0.5 font-mono text-[10px]">
          {(['ALL', 'NEW', 'READ', 'ARCHIVED'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={cn(
                'rounded-[1px] px-2.5 py-1 uppercase',
                filter === tab
                  ? 'bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                  : 'text-[#8a8984]'
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      {feedback ? (
        <p role="alert" className="font-mono text-xs text-[#ff4d00]">
          {feedback}
        </p>
      ) : null}

      {filtered.length === 0 ? (
        <EmptyState
          code="INBOX // 0"
          title="Bu filtrede mesaj bulunmuyor"
          description="Yeni iletişim formu gönderimleri KVKK uyumlu şekilde burada listelenir."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((msg) => (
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
                      {msg.status}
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
                      onClick={() => void handleStatus(msg.id, 'NEW')}
                    >
                      NEW
                    </Button>
                  ) : null}
                  {msg.status !== 'READ' ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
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
                      onClick={() => void handleStatus(msg.id, 'ARCHIVED')}
                    >
                      <Archive className="h-3 w-3" />
                      <span>Arşivle</span>
                    </Button>
                  ) : null}

                  {confirmDeleteId === msg.id ? (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => void handleDelete(msg.id)}
                    >
                      <Check className="h-3 w-3" />
                      <span>Kalıcı Sil (KVKK m.7)</span>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmDeleteId(msg.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[#ff4d00]" />
                      <span>Sil</span>
                    </Button>
                  )}
                </div>
              </div>
            </HardwareModule>
          ))}
        </div>
      )}
    </div>
  );
}
