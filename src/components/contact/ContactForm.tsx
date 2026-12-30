'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { sendContactMessage } from '@/actions/contact';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { Input, Textarea } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { localizeHref } from '@/lib/i18n';
import type { ContactActionState, Locale } from '@/types/content';

const INITIAL_STATE: ContactActionState = {
  status: 'idle',
};

export function ContactForm({ locale }: { locale: Locale }) {
  const [state, formAction, isPending] = React.useActionState(
    sendContactMessage,
    INITIAL_STATE
  );
  const dict = useLanguage().dict.contact.form;
  const fieldErrors = state.fieldErrors;

  return (
    <HardwareModule tone="chassis" className="p-6 sm:p-8">
      <form action={formAction} className="space-y-5" noValidate>
        <input type="hidden" name="locale" value={locale} />

        {/* Honeypot anti-spam field — invisible to real users */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
        >
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="contact-name"
              className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#f0ede6]/85"
            >
              {dict.nameLabel} <span className="text-[#ff4d00]">*</span>
            </label>
            <Input
              id="contact-name"
              name="name"
              required
              autoComplete="name"
              placeholder={dict.namePlaceholder}
              aria-invalid={Boolean(fieldErrors?.name)}
              aria-describedby={fieldErrors?.name ? 'error-name' : undefined}
            />
            {fieldErrors?.name?.[0] ? (
              <p id="error-name" className="font-mono text-[11px] text-[#ff4d00]">
                {fieldErrors.name[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="contact-email"
              className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#f0ede6]/85"
            >
              {dict.emailLabel} <span className="text-[#ff4d00]">*</span>
            </label>
            <Input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder={dict.emailPlaceholder}
              aria-invalid={Boolean(fieldErrors?.email)}
              aria-describedby={fieldErrors?.email ? 'error-email' : undefined}
            />
            {fieldErrors?.email?.[0] ? (
              <p id="error-email" className="font-mono text-[11px] text-[#ff4d00]">
                {fieldErrors.email[0]}
              </p>
            ) : null}
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="contact-subject"
            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#f0ede6]/85"
          >
            {dict.subjectLabel}
          </label>
          <Input
            id="contact-subject"
            name="subject"
            placeholder={dict.subjectPlaceholder}
            aria-invalid={Boolean(fieldErrors?.subject)}
            aria-describedby={fieldErrors?.subject ? 'error-subject' : undefined}
          />
          {fieldErrors?.subject?.[0] ? (
            <p id="error-subject" className="font-mono text-[11px] text-[#ff4d00]">
              {fieldErrors.subject[0]}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="contact-message"
            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#f0ede6]/85"
          >
            {dict.messageLabel} <span className="text-[#ff4d00]">*</span>
          </label>
          <Textarea
            id="contact-message"
            name="message"
            required
            placeholder={dict.messagePlaceholder}
            aria-invalid={Boolean(fieldErrors?.message)}
            aria-describedby={
              fieldErrors?.message ? 'hint-kvkk-m6 error-message' : 'hint-kvkk-m6'
            }
          />
          <p id="hint-kvkk-m6" className="text-[11px] leading-relaxed text-[#8a8984]">
            {locale === 'tr'
              ? 'KVKK m.6 hatırlatması: Lütfen mesajınızda sağlık verisi, kimlik/pasaport numarası, finansal parola veya özel nitelikli kişisel veri paylaşmayın.'
              : 'KVKK Art. 6 reminder: Please do not share health data, ID numbers, credentials, or sensitive personal information in this message.'}
          </p>
          {fieldErrors?.message?.[0] ? (
            <p id="error-message" className="font-mono text-[11px] text-[#ff4d00]">
              {fieldErrors.message[0]}
            </p>
          ) : null}
        </div>

        {/* Legal Checkboxes — NEVER pre-checked */}
        <div className="space-y-3 border-t border-[#f0ede6]/12 pt-5">
          <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-[#f0ede6]/88">
            <input
              type="checkbox"
              name="kvkkNoticeAck"
              defaultChecked={false}
              required
              aria-invalid={Boolean(fieldErrors?.kvkkNoticeAck)}
              aria-describedby={
                fieldErrors?.kvkkNoticeAck ? 'error-kvkk' : undefined
              }
              className="mt-0.5 h-4 w-4 shrink-0 rounded-[1px] border border-[#f0ede6]/30 bg-[#0a0b0c] accent-[#ff4d00]"
            />
            <span>
              {dict.kvkkLabelPrefix}
              <Link
                href={localizeHref(locale, '/gizlilik')}
                className="text-[#f0ede6] underline decoration-[#ff4d00]/80 underline-offset-3 hover:text-[#ff4d00]"
              >
                {dict.kvkkLinkLabel}
              </Link>
              {dict.kvkkLabelSuffix}{' '}
              <span className="text-[#ff4d00]" aria-hidden="true">
                *
              </span>
            </span>
          </label>
          {fieldErrors?.kvkkNoticeAck?.[0] ? (
            <p id="error-kvkk" className="pl-7 font-mono text-[11px] text-[#ff4d00]">
              {fieldErrors.kvkkNoticeAck[0]}
            </p>
          ) : null}

          <div className="space-y-1.5">
            <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-[#8a8984]">
              <input
                type="checkbox"
                name="crossBorderConsent"
                defaultChecked={false}
                className="mt-0.5 h-4 w-4 shrink-0 rounded-[1px] border border-[#f0ede6]/25 bg-[#0a0b0c] accent-[#ff4d00]"
              />
              <span>{dict.crossBorderLabel}</span>
            </label>
            <p className="pl-7 text-[11px] leading-relaxed text-[#8a8984]/85">
              {locale === 'tr'
                ? 'Yurt dışı barındırma kullanmak istemiyorsanız formu göndermeden yandaki doğrudan e-posta bağlantısını tercih edebilirsiniz.'
                : 'If you prefer not to use international hosting, you may write directly via the email link beside this form.'}
            </p>
          </div>
        </div>

        {state.status === 'success' && state.message ? (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-[2px] border border-[#f0ede6]/35 bg-[#181a1f] p-3.5 text-sm text-[#f0ede6]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4d00]" />
            <p>{state.message}</p>
          </div>
        ) : null}

        {state.status === 'error' && state.message ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-[2px] border border-[#ff4d00]/65 bg-[#ff4d00]/10 p-3.5 text-sm text-[#f0ede6]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4d00]" />
            <p>{state.message}</p>
          </div>
        ) : null}

        <div className="pt-1">
          <Button type="submit" size="lg" disabled={isPending} className="w-full sm:w-auto">
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{dict.submitPending}</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>{dict.submitIdle}</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </HardwareModule>
  );
}
