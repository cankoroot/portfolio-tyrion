'use server';

import { createHmac, randomBytes } from 'node:crypto';
import { isIP } from 'node:net';
import { headers } from 'next/headers';
import { DEFAULT_LOCALE, getDictionary, isValidLocale } from '@/lib/i18n';
import { getRepository } from '@/lib/repositories';
import { SITE_CONFIG } from '@/lib/site-config';
import { createContactSchema, flattenContactErrors } from '@/lib/validations';
import type { ContactActionState, Locale } from '@/types/content';

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
// Higher ceiling only for truly headerless environments so a few requests do not DoS everyone.
const RATE_LIMIT_UNKNOWN_MAX_REQUESTS = 20;
const MAX_RATE_LIMIT_ENTRIES = 1000;
const MAX_RAW_FIELD_LENGTH = 8000;
const RETENTION_DAYS = 365;

const globalForRateLimit = globalThis as unknown as {
  __cankorootRateLimitSalt?: string;
};

function getFallbackSalt(): string {
  if (!globalForRateLimit.__cankorootRateLimitSalt) {
    globalForRateLimit.__cankorootRateLimitSalt = randomBytes(32).toString('hex');
  }
  return globalForRateLimit.__cankorootRateLimitSalt;
}

const rateLimitStore = new Map<string, number[]>();

function getRateLimitSalt(): string {
  const configured = process.env.CONTACT_RATE_LIMIT_SALT?.trim();
  return configured && configured.length >= 16 ? configured : getFallbackSalt();
}

function hashClientKey(rawIp: string): string {
  return createHmac('sha256', getRateLimitSalt())
    .update(rawIp)
    .digest('hex');
}

function normalizeIpCandidate(candidate: string | null | undefined): string | null {
  if (!candidate) {
    return null;
  }
  let cleaned = candidate.trim().toLowerCase();
  if (!cleaned || cleaned.length > 64) {
    return null;
  }
  if (cleaned.startsWith('::ffff:')) {
    cleaned = cleaned.slice('::ffff:'.length);
  }
  return isIP(cleaned) !== 0 ? cleaned : null;
}

function extractClientIp(hdrs: Headers): string {
  // Prefer platform-set single-IP headers before parsing multi-hop x-forwarded-for.
  for (const headerName of ['x-vercel-forwarded-for', 'cf-connecting-ip', 'x-real-ip']) {
    const raw = hdrs.get(headerName);
    if (raw) {
      const firstToken = raw.split(',')[0];
      const valid = normalizeIpCandidate(firstToken);
      if (valid) {
        return valid;
      }
    }
  }

  const forwarded = hdrs.get('x-forwarded-for');
  if (forwarded) {
    for (const part of forwarded.split(',')) {
      const valid = normalizeIpCandidate(part);
      if (valid) {
        return valid;
      }
    }
  }

  return 'unknown';
}

function pruneRateLimitStore(now: number): void {
  for (const [key, timestamps] of rateLimitStore.entries()) {
    const active = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
    if (active.length === 0) {
      rateLimitStore.delete(key);
    } else if (active.length !== timestamps.length) {
      rateLimitStore.set(key, active);
    }
  }

  if (rateLimitStore.size >= MAX_RATE_LIMIT_ENTRIES) {
    const targetSize = MAX_RATE_LIMIT_ENTRIES - 1;
    // Prefer evicting non-saturated entries so spoofed-IP floods cannot evict blocked attackers.
    for (const [key, timestamps] of rateLimitStore.entries()) {
      if (rateLimitStore.size <= targetSize) {
        break;
      }
      if (timestamps.length < RATE_LIMIT_MAX_REQUESTS) {
        rateLimitStore.delete(key);
      }
    }

    for (const key of rateLimitStore.keys()) {
      if (rateLimitStore.size <= targetSize) {
        break;
      }
      rateLimitStore.delete(key);
    }
  }
}

function checkRateLimit(hashedKey: string, maxRequests: number, now: number): boolean {
  pruneRateLimitStore(now);

  const history = (rateLimitStore.get(hashedKey) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );

  if (history.length >= maxRequests) {
    // Refresh insertion order (LRU) so actively blocked keys stay pinned.
    rateLimitStore.delete(hashedKey);
    rateLimitStore.set(hashedKey, history);
    return false;
  }

  history.push(now);
  rateLimitStore.delete(hashedKey);
  rateLimitStore.set(hashedKey, history);
  return true;
}

function getFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

function isHoneypotTriggered(formData: FormData): boolean {
  const value = formData.get('website');
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  return value !== null;
}

function resolveLocale(formData: FormData): Locale {
  const value = getFormString(formData, 'locale').trim();
  return isValidLocale(value) ? value : DEFAULT_LOCALE;
}

function parseCheckbox(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === 'on' || value === 'true' || value === '1';
}

export async function sendContactMessage(
  _prevState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
  void _prevState;

  if (!(formData instanceof FormData)) {
    return {
      status: 'error',
      message: getDictionary(DEFAULT_LOCALE).contact.form.genericError,
    };
  }

  const locale = resolveLocale(formData);
  const dict = getDictionary(locale).contact.form;

  // Silent honeypot drop — do not tip off automated bots or write to DB.
  if (isHoneypotTriggered(formData)) {
    return {
      status: 'success',
      message: dict.successMessage,
      submittedAt: new Date().toISOString(),
    };
  }

  const hdrs = await headers();
  const clientIp = extractClientIp(hdrs);
  const clientHash = hashClientKey(clientIp);
  const maxRequests =
    clientIp === 'unknown'
      ? RATE_LIMIT_UNKNOWN_MAX_REQUESTS
      : RATE_LIMIT_MAX_REQUESTS;
  const nowMs = Date.now();

  if (!checkRateLimit(clientHash, maxRequests, nowMs)) {
    return {
      status: 'error',
      message: dict.rateLimitError,
    };
  }

  const rawName = getFormString(formData, 'name');
  const rawEmail = getFormString(formData, 'email');
  const rawSubject = getFormString(formData, 'subject');
  const rawMessage = getFormString(formData, 'message');

  if (
    rawName.length > MAX_RAW_FIELD_LENGTH ||
    rawEmail.length > MAX_RAW_FIELD_LENGTH ||
    rawSubject.length > MAX_RAW_FIELD_LENGTH ||
    rawMessage.length > MAX_RAW_FIELD_LENGTH
  ) {
    return {
      status: 'error',
      message: dict.validationError,
    };
  }

  const rawInput = {
    name: rawName,
    email: rawEmail,
    subject: rawSubject,
    message: rawMessage,
    kvkkNoticeAck: parseCheckbox(formData, 'kvkkNoticeAck'),
    crossBorderConsent: parseCheckbox(formData, 'crossBorderConsent'),
    website: '',
  };

  const schema = createContactSchema(locale);
  const parsed = schema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      status: 'error',
      message: dict.validationError,
      fieldErrors: flattenContactErrors(parsed.error),
    };
  }

  // Defense-in-depth explicit server-side KVKK check.
  if (parsed.data.kvkkNoticeAck !== true) {
    return {
      status: 'error',
      message: dict.validationError,
      fieldErrors: {
        kvkkNoticeAck: [getDictionary(locale).contact.validation.kvkkRequired],
      },
    };
  }

  const now = new Date(nowMs);
  const expiresAt = new Date(nowMs + RETENTION_DAYS * 24 * 60 * 60 * 1000);
  const consent = Boolean(parsed.data.crossBorderConsent);

  try {
    const repo = getRepository();
    await repo.createContactMessage({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject ? parsed.data.subject : null,
      message: parsed.data.message,
      kvkkNoticeAck: true,
      kvkkAckAt: now,
      policyVersion: SITE_CONFIG.policyVersion,
      crossBorderConsent: consent,
      crossBorderConsentAt: consent ? now : null,
      expiresAt,
    });

    return {
      status: 'success',
      message: dict.successMessage,
      submittedAt: now.toISOString(),
    };
  } catch {
    return {
      status: 'error',
      message: dict.genericError,
    };
  }
}
