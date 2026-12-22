import { z } from 'zod';
import { getDictionary } from '@/lib/i18n';
import type { ContactFieldErrors, Locale } from '@/types/content';

const SINGLE_LINE_CONTROL_PATTERN = /[\u0000-\u001f\u007f]/;
const MULTILINE_CONTROL_PATTERN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

export function createContactSchema(locale: Locale) {
  const { validation } = getDictionary(locale).contact;

  return z.object({
    name: z
      .string()
      .trim()
      .min(2, validation.nameMin)
      .max(80, validation.nameMax)
      .refine((value) => !SINGLE_LINE_CONTROL_PATTERN.test(value), {
        message: validation.nameMin,
      }),
    // Trim and enforce length BEFORE running email format validation (Zod v4 order).
    email: z
      .string()
      .trim()
      .max(160, validation.emailInvalid)
      .refine((value) => !SINGLE_LINE_CONTROL_PATTERN.test(value), {
        message: validation.emailInvalid,
      })
      .pipe(z.email(validation.emailInvalid)),
    subject: z
      .string()
      .trim()
      .max(120, validation.subjectMax)
      .refine((value) => !SINGLE_LINE_CONTROL_PATTERN.test(value), {
        message: validation.subjectMax,
      })
      .optional()
      .default(''),
    message: z
      .string()
      .transform((value) => value.replace(/\r\n?/g, '\n').trim())
      .refine((value) => value.length >= 10, {
        message: validation.messageMin,
      })
      .refine((value) => value.length <= 2000, {
        message: validation.messageMax,
      })
      .refine((value) => !MULTILINE_CONTROL_PATTERN.test(value), {
        message: validation.messageMax,
      }),
    kvkkNoticeAck: z.literal(true, {
      error: validation.kvkkRequired,
    }),
    crossBorderConsent: z.boolean().optional().default(false),
    website: z.string().max(0, validation.honeypot).optional().default(''),
  });
}

export type ContactFormInput = z.infer<ReturnType<typeof createContactSchema>>;

export function flattenContactErrors(
  error: z.ZodError<ContactFormInput>
): ContactFieldErrors {
  const { fieldErrors } = z.flattenError(error);
  return {
    name: fieldErrors.name,
    email: fieldErrors.email,
    subject: fieldErrors.subject,
    message: fieldErrors.message,
    kvkkNoticeAck: fieldErrors.kvkkNoticeAck,
    crossBorderConsent: fieldErrors.crossBorderConsent,
    website: fieldErrors.website,
  };
}

export const startChatSessionSchema = z.object({
  visitorName: z
    .string()
    .trim()
    .max(60)
    .refine((value) => !SINGLE_LINE_CONTROL_PATTERN.test(value), {
      message: 'Invalid characters in name.',
    })
    .optional()
    .default(''),
  initialMessage: z
    .string()
    .transform((value) => value.replace(/\r\n?/g, '\n').trim())
    .refine((value) => value.length <= 2000, {
      message: 'Message must be 2000 characters or fewer.',
    })
    .refine((value) => !MULTILINE_CONTROL_PATTERN.test(value), {
      message: 'Invalid control characters in message.',
    })
    .optional()
    .default(''),
  kvkkNoticeAck: z.literal(true, {
    error: 'KVKK notice acknowledgment is required.',
  }),
  locale: z.enum(['tr', 'en']).optional().default('tr'),
});

export const sendChatMessageSchema = z.object({
  sessionId: z.uuid().optional(),
  asAdmin: z.boolean().optional().default(false),
  content: z
    .string()
    .transform((value) => value.replace(/\r\n?/g, '\n').trim())
    .refine((value) => value.length >= 1, {
      message: 'Message cannot be empty.',
    })
    .refine((value) => value.length <= 2000, {
      message: 'Message must be 2000 characters or fewer.',
    })
    .refine((value) => !MULTILINE_CONTROL_PATTERN.test(value), {
      message: 'Invalid control characters in message.',
    }),
});

export const markReadSchema = z.object({
  sessionId: z.uuid(),
  asAdmin: z.boolean().optional().default(false),
});

export const updateSessionStatusSchema = z.object({
  status: z.enum(['OPEN', 'ARCHIVED']),
});

export const adminLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .max(160)
    .refine((value) => !SINGLE_LINE_CONTROL_PATTERN.test(value), {
      message: 'Invalid email address.',
    })
    .pipe(z.email('Invalid email address.')),
  password: z.string().min(6, 'Password is required.').max(256),
});

const SAFE_ANALYTICS_SLUG_PATTERN = /^(\/|\/[a-z0-9][a-z0-9/_-]*|[a-z0-9][a-z0-9_-]*)$/i;

export const analyticsCollectSchema = z.object({
  kind: z.enum(['pageview', 'engagement']),
  entityType: z.enum(['PAGE', 'POST', 'PROJECT']),
  entitySlug: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .refine(
      (value) =>
        !value.includes('..') &&
        !value.includes('\\') &&
        !value.includes('//'),
      {
        message: 'Invalid entity slug.',
      }
    )
    .refine((value) => SAFE_ANALYTICS_SLUG_PATTERN.test(value), {
      message: 'Invalid entity slug characters.',
    })
    .refine(
      (value) => {
        const normalized = value.toLowerCase().replace(/^\/+/, '');
        return (
          normalized !== 'admin' &&
          !normalized.startsWith('admin/') &&
          !normalized.includes('/admin/') &&
          !normalized.endsWith('/admin')
        );
      },
      { message: 'Admin routes cannot be tracked.' }
    ),
  locale: z.enum(['tr', 'en']),
  referrer: z
    .string()
    .max(500)
    .refine((value) => !SINGLE_LINE_CONTROL_PATTERN.test(value), {
      message: 'Invalid referrer characters.',
    })
    .optional(),
  depthReached: z.number().int().min(0).max(100).optional(),
  durationSec: z.number().int().min(0).max(1800).optional(),
  milestones: z
    .object({
      d25: z.boolean(),
      d50: z.boolean(),
      d75: z.boolean(),
      d100: z.boolean(),
    })
    .optional(),
});
