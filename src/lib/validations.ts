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
  website: z.string().max(0, 'Invalid request.').optional().default(''),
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

// Shared attachment constants synced strictly with src/lib/chat/file-validation.ts
export const MAX_CHAT_ATTACHMENT_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_CHAT_ATTACHMENT_MIMES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
  'text/markdown',
  'application/zip',
] as const;

export const chatAttachmentMetaSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .refine((value) => !SINGLE_LINE_CONTROL_PATTERN.test(value), {
      message: 'Invalid filename characters.',
    }),
  mime: z.enum(ALLOWED_CHAT_ATTACHMENT_MIMES),
  size: z.number().int().min(1).max(MAX_CHAT_ATTACHMENT_BYTES),
});

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isStrictHttpsUrl(value: string): boolean {
  if (!value || SINGLE_LINE_CONTROL_PATTERN.test(value)) {
    return false;
  }
  const lower = value.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return (
      parsed.protocol === 'https:' &&
      Boolean(parsed.hostname) &&
      !parsed.username &&
      !parsed.password
    );
  } catch {
    return false;
  }
}

const optionalHttpsUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((val) => val === '' || isStrictHttpsUrl(val), {
    message: 'Only valid https:// URLs are allowed.',
  })
  .optional()
  .transform((val) => (val && val.length > 0 ? val : null));

const optionalCoverImageSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => {
      if (val === '') return true;
      if (
        val.includes('..') ||
        val.includes('\\') ||
        SINGLE_LINE_CONTROL_PATTERN.test(val) ||
        /%2e|%2f|%5c/i.test(val)
      ) {
        return false;
      }
      if (/^\/projects\/[a-z0-9-]+\.(png|jpe?g|webp|avif)$/i.test(val)) {
        return true;
      }
      if (!isStrictHttpsUrl(val)) {
        return false;
      }
      try {
        const parsed = new URL(val);
        let decodedPath = parsed.pathname;
        try {
          decodedPath = decodeURIComponent(parsed.pathname);
        } catch {
          return false;
        }
        return !/\.svgz?$/i.test(parsed.pathname) && !/\.svgz?$/i.test(decodedPath);
      } catch {
        return false;
      }
    },
    { message: 'Cover image must be a safe local /projects/* or https:// raster image.' }
  )
  .optional()
  .transform((val) => (val && val.length > 0 ? val : null));

const optionalPlaygroundPresetSchema = z
  .enum(['motion', 'queue', 'sync', 'shader', 'slo', 'rag', 'cli', 'oracle'])
  .optional()
  .nullable()
  .transform((val) => val ?? null);

const architectureNodeSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9_-]+$/i),
  code: z.string().trim().min(1).max(16),
  label: z.string().trim().min(1).max(60),
  protocol: z.string().trim().min(1).max(60),
  roleTr: z.string().trim().min(1).max(320),
  roleEn: z.string().trim().min(1).max(320),
  metric: z.string().trim().min(1).max(40),
  position: z.object({
    x: z.number().finite().min(-4000).max(4000),
    y: z.number().finite().min(-4000).max(4000),
  }),
});

const architectureEdgeSchema = z.object({
  id: z.string().trim().min(1).max(80),
  source: z.string().trim().min(1).max(60),
  target: z.string().trim().min(1).max(60),
  animated: z.boolean().optional(),
  label: z.string().trim().max(60).optional(),
});

export const architectureGraphSchema = z
  .object({
    nodes: z.array(architectureNodeSchema).max(25),
    edges: z.array(architectureEdgeSchema).max(50),
  })
  .refine(
    (data) => JSON.stringify(data).length <= 32 * 1024,
    { message: 'Architecture graph JSON exceeds 32 KB limit.' }
  );

export const siteNowSchema = z.object({
  activeProjectTr: z.string().trim().min(2).max(140),
  activeProjectEn: z.string().trim().max(140).optional().default(''),
  activeProjectSlug: z.string().trim().min(1).max(120).regex(SLUG_PATTERN),
  activeProjectDescTr: z.string().trim().min(4).max(500),
  activeProjectDescEn: z.string().trim().max(500).optional().default(''),
  progress: z.number().int().min(0).max(100),
  readingTitle: z.string().trim().min(2).max(200),
  readingAuthor: z.string().trim().min(2).max(140),
  readingUrl: optionalHttpsUrlSchema,
  movieTitle: z
    .string()
    .trim()
    .max(160)
    .refine((value) => !SINGLE_LINE_CONTROL_PATTERN.test(value), {
      message: 'Invalid characters in movie title.',
    })
    .optional()
    .default(''),
  movieDirectorYear: z
    .string()
    .trim()
    .max(140)
    .refine((value) => !SINGLE_LINE_CONTROL_PATTERN.test(value), {
      message: 'Invalid characters in movie details.',
    })
    .optional()
    .default(''),
  languageName: z
    .string()
    .trim()
    .max(100)
    .refine((value) => !SINGLE_LINE_CONTROL_PATTERN.test(value), {
      message: 'Invalid characters in language name.',
    })
    .optional()
    .default(''),
  languageNote: z
    .string()
    .trim()
    .max(240)
    .refine((value) => !SINGLE_LINE_CONTROL_PATTERN.test(value), {
      message: 'Invalid characters in language note.',
    })
    .optional()
    .default(''),
  learningTech: z.string().trim().min(2).max(140),
  learningNoteTr: z.string().trim().min(4).max(400),
  learningNoteEn: z.string().trim().max(400).optional().default(''),
  statusNoteTr: z.string().trim().min(2).max(280),
  statusNoteEn: z.string().trim().max(280).optional().default(''),
  statusMode: z.enum(['auto', 'coding', 'available', 'afk']),
});

export const adminProjectSchema = z.object({
  id: z.uuid().optional(),
  slug: z.string().trim().min(2).max(120).regex(SLUG_PATTERN),
  titleTr: z.string().trim().min(2).max(160),
  titleEn: z.string().trim().max(160).optional().default(''),
  taglineTr: z.string().trim().min(4).max(240),
  taglineEn: z.string().trim().max(240).optional().default(''),
  summaryTr: z.string().trim().min(10).max(2000),
  summaryEn: z.string().trim().max(2000).optional().default(''),
  architectureTr: z.string().max(25000).optional().nullable(),
  architectureEn: z.string().max(25000).optional().nullable(),
  highlightsTr: z.array(z.string().trim().min(1).max(300)).max(20).default([]),
  highlightsEn: z.array(z.string().trim().min(1).max(300)).max(20).default([]),
  category: z.enum(['FULLSTACK', 'SYSTEMS', 'MOBILE', 'AI', 'CREATIVE_3D']),
  techStack: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
  coverImage: optionalCoverImageSchema,
  liveUrl: optionalHttpsUrlSchema,
  githubUrl: optionalHttpsUrlSchema,
  year: z.number().int().min(2000).max(2100),
  status: z.string().trim().min(2).max(60),
  architectureGraph: z
    .union([architectureGraphSchema, z.string().max(32 * 1024)])
    .optional()
    .nullable(),
  playgroundPreset: optionalPlaygroundPresetSchema,
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(10000).default(0),
});

export const adminPostSchema = z
  .object({
    id: z.uuid().optional(),
    slug: z.string().trim().min(2).max(120).regex(SLUG_PATTERN),
    titleTr: z.string().trim().min(3).max(200),
    titleEn: z.string().trim().max(200).optional().default(''),
    excerptTr: z.string().trim().min(10).max(400),
    excerptEn: z.string().trim().max(400).optional().default(''),
    contentTr: z.string().trim().min(20).max(100000),
    contentEn: z.string().trim().max(100000).optional().default(''),
    type: z.enum(['NEWS', 'ARTICLE']),
    tags: z.array(z.string().trim().min(1).max(40)).max(15).default([]),
    readingTimeMin: z.number().int().min(1).max(120),
    sourceName: z
      .string()
      .trim()
      .max(120)
      .optional()
      .transform((val) => (val && val.length > 0 ? val : null)),
    sourceUrl: optionalHttpsUrlSchema,
    playgroundPreset: optionalPlaygroundPresetSchema,
    featured: z.boolean().default(false),
    published: z.boolean().default(false),
    publishedAt: z.string().datetime().optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'NEWS') {
      if (!data.sourceName) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['sourceName'],
          message: '5846 FSEK: sourceName is required for NEWS entries.',
        });
      }
      if (!data.sourceUrl || !isStrictHttpsUrl(data.sourceUrl)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['sourceUrl'],
          message: '5846 FSEK: A valid https:// sourceUrl is required for NEWS entries.',
        });
      }
    }
  });

export const adminChangelogSchema = z.object({
  id: z.uuid().optional(),
  version: z.string().trim().min(1).max(40),
  titleTr: z.string().trim().min(3).max(180),
  titleEn: z.string().trim().max(180).optional().default(''),
  summaryTr: z.string().trim().min(6).max(500),
  summaryEn: z.string().trim().max(500).optional().default(''),
  detailsTr: z.string().max(15000).optional().nullable(),
  detailsEn: z.string().max(15000).optional().nullable(),
  type: z.enum(['FEATURE', 'IMPROVEMENT', 'FIX', 'LEARNING']),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  published: z.boolean().default(false),
  releasedAt: z.string().datetime(),
});

export type StartChatSessionInput = z.infer<typeof startChatSessionSchema>;
export type SendChatMessageInput = z.infer<typeof sendChatMessageSchema>;
export type MarkReadInput = z.infer<typeof markReadSchema>;
export type UpdateSessionStatusInput = z.infer<typeof updateSessionStatusSchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
export type AnalyticsCollectInput = z.infer<typeof analyticsCollectSchema>;
export type ChatAttachmentMetaInput = z.infer<typeof chatAttachmentMetaSchema>;
export type ArchitectureGraphInput = z.infer<typeof architectureGraphSchema>;
export type SiteNowInput = z.infer<typeof siteNowSchema>;
export type AdminProjectInput = z.infer<typeof adminProjectSchema>;
export type AdminPostInput = z.infer<typeof adminPostSchema>;
export type AdminChangelogInput = z.infer<typeof adminChangelogSchema>;
