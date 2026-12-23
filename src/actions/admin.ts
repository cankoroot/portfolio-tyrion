'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireAdmin } from '@/lib/admin-auth';
import { getPrismaClient } from '@/lib/db';
import {
  createSupabaseServerAuthClient,
  isSupabaseServerAuthConfigured,
} from '@/lib/supabase/server';
import {
  adminChangelogSchema,
  adminPostSchema,
  adminProjectSchema,
  architectureGraphSchema,
  siteNowSchema,
} from '@/lib/validations';
import type { AdminActionResult, MessageStatus } from '@/types/content';

const uuidSchema = z.uuid();

async function isSameOriginHeaders(): Promise<boolean> {
  const hdrs = await headers();
  const secFetchSite = hdrs.get('sec-fetch-site')?.trim().toLowerCase();
  if (secFetchSite === 'cross-site') {
    return false;
  }

  const host = (
    hdrs.get('x-forwarded-host')?.split(',')[0] ??
    hdrs.get('host') ??
    ''
  )
    .trim()
    .toLowerCase();
  if (!host) {
    return false;
  }

  const origin = hdrs.get('origin')?.trim();
  const source = origin || hdrs.get('referer')?.trim();
  if (!source) {
    return false;
  }

  try {
    const parsed = new URL(source);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    return parsed.host.toLowerCase() === host;
  } catch {
    return false;
  }
}

async function verifyAdminAndOrigin(): Promise<
  | { ok: true }
  | { ok: false; status: 401 | 403; error: string }
> {
  try {
    await requireAdmin();
  } catch {
    return {
      ok: false,
      status: 401,
      error: 'Unauthorized: active admin session required.',
    };
  }

  const sameOrigin = await isSameOriginHeaders();
  if (!sameOrigin) {
    return {
      ok: false,
      status: 403,
      error: 'Forbidden: cross-origin mutation rejected.',
    };
  }

  return { ok: true };
}

function revalidatePublicSite(opts?: {
  projectSlug?: string;
  postSlug?: string;
  oldSlug?: string;
}): void {
  const staticPaths = [
    '/tr',
    '/en',
    '/tr/projeler',
    '/en/projeler',
    '/tr/blog',
    '/en/blog',
    '/tr/gunluk',
    '/en/gunluk',
    '/sitemap.xml',
    '/rss.xml',
    '/admin',
    '/admin/projeler',
    '/admin/yazilar',
    '/admin/gunluk',
    '/admin/mesajlar',
  ];

  for (const p of staticPaths) {
    revalidatePath(p);
  }

  const projectSlugs = new Set<string>();
  if (opts?.projectSlug) projectSlugs.add(opts.projectSlug);
  if (opts?.oldSlug && opts?.projectSlug) projectSlugs.add(opts.oldSlug);
  for (const slug of projectSlugs) {
    revalidatePath(`/tr/projeler/${slug}`);
    revalidatePath(`/en/projeler/${slug}`);
  }

  const postSlugs = new Set<string>();
  if (opts?.postSlug) postSlugs.add(opts.postSlug);
  if (opts?.oldSlug && opts?.postSlug) postSlugs.add(opts.oldSlug);
  for (const slug of postSlugs) {
    revalidatePath(`/tr/blog/${slug}`);
    revalidatePath(`/en/blog/${slug}`);
  }
}

function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: string }).code === 'P2002'
  );
}

function firstZodIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  return issue ? `${issue.path.join('.') || 'field'}: ${issue.message}` : 'Validation failed.';
}

export async function saveProjectAction(
  rawInput: unknown
): Promise<AdminActionResult<{ id: string; slug: string }>> {
  const gate = await verifyAdminAndOrigin();
  if (!gate.ok) return gate;

  const prisma = getPrismaClient();
  if (!prisma) {
    return { ok: false, status: 500, error: 'Database unavailable.' };
  }

  const parsed = adminProjectSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, status: 400, error: firstZodIssue(parsed.error) };
  }

  const d = parsed.data;
  let parsedGraph: unknown = null;
  if (d.architectureGraph) {
    if (typeof d.architectureGraph === 'string') {
      const trimmed = d.architectureGraph.trim();
      if (trimmed) {
        let jsonVal: unknown;
        try {
          jsonVal = JSON.parse(trimmed);
        } catch {
          return {
            ok: false,
            status: 400,
            error: 'architectureGraph geçerli bir JSON değil.',
          };
        }
        const graphCheck = architectureGraphSchema.safeParse(jsonVal);
        if (!graphCheck.success) {
          return {
            ok: false,
            status: 400,
            error: firstZodIssue(graphCheck.error),
          };
        }
        parsedGraph = graphCheck.data;
      }
    } else {
      parsedGraph = d.architectureGraph;
    }
  }

  const data = {
    slug: d.slug,
    titleTr: d.titleTr,
    titleEn: d.titleEn || d.titleTr,
    taglineTr: d.taglineTr,
    taglineEn: d.taglineEn || d.taglineTr,
    summaryTr: d.summaryTr,
    summaryEn: d.summaryEn || d.summaryTr,
    architectureTr: d.architectureTr ?? null,
    architectureEn: d.architectureEn || d.architectureTr || null,
    highlightsTr: d.highlightsTr,
    highlightsEn: d.highlightsEn.length > 0 ? d.highlightsEn : d.highlightsTr,
    category: d.category,
    techStack: d.techStack,
    coverImage: d.coverImage,
    liveUrl: d.liveUrl,
    githubUrl: d.githubUrl,
    year: d.year,
    status: d.status,
    architectureGraph: parsedGraph ? JSON.parse(JSON.stringify(parsedGraph)) : null,
    playgroundPreset: d.playgroundPreset,
    featured: d.featured,
    published: d.published,
    sortOrder: d.sortOrder,
  };

  try {
    let oldSlug: string | undefined;
    let saved: { id: string; slug: string };
    if (d.id) {
      const existing = await prisma.project.findUnique({
        where: { id: d.id },
        select: { slug: true },
      });
      oldSlug = existing?.slug;
      saved = await prisma.project.update({
        where: { id: d.id },
        data,
        select: { id: true, slug: true },
      });
    } else {
      saved = await prisma.project.create({
        data,
        select: { id: true, slug: true },
      });
    }

    revalidatePublicSite({ projectSlug: saved.slug, oldSlug });
    return { ok: true, status: 200, data: saved };
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      return {
        ok: false,
        status: 400,
        error: 'Bu slug başka bir projede zaten kullanılıyor.',
      };
    }
    return { ok: false, status: 500, error: 'Proje kaydedilemedi.' };
  }
}

export async function deleteProjectAction(
  id: string
): Promise<AdminActionResult> {
  const gate = await verifyAdminAndOrigin();
  if (!gate.ok) return gate;

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, status: 400, error: 'Geçersiz proje ID.' };
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return { ok: false, status: 500, error: 'Database unavailable.' };
  }

  try {
    const deleted = await prisma.project.delete({
      where: { id },
      select: { slug: true },
    });
    revalidatePublicSite({ projectSlug: deleted.slug });
    return { ok: true, status: 200 };
  } catch {
    return { ok: false, status: 500, error: 'Proje silinemedi.' };
  }
}

export async function toggleProjectFlagAction(
  id: string,
  flag: 'published' | 'featured',
  value: boolean
): Promise<AdminActionResult> {
  const gate = await verifyAdminAndOrigin();
  if (!gate.ok) return gate;

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, status: 400, error: 'Geçersiz proje ID.' };
  }
  if ((flag !== 'published' && flag !== 'featured') || typeof value !== 'boolean') {
    return { ok: false, status: 400, error: 'Geçersiz parametre.' };
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return { ok: false, status: 500, error: 'Database unavailable.' };
  }

  try {
    const updated = await prisma.project.update({
      where: { id },
      data: flag === 'published' ? { published: value } : { featured: value },
      select: { slug: true },
    });
    revalidatePublicSite({ projectSlug: updated.slug });
    return { ok: true, status: 200 };
  } catch {
    return { ok: false, status: 500, error: 'Durum güncellenemedi.' };
  }
}

export async function savePostAction(
  rawInput: unknown
): Promise<AdminActionResult<{ id: string; slug: string }>> {
  const gate = await verifyAdminAndOrigin();
  if (!gate.ok) return gate;

  const prisma = getPrismaClient();
  if (!prisma) {
    return { ok: false, status: 500, error: 'Database unavailable.' };
  }

  const parsed = adminPostSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, status: 400, error: firstZodIssue(parsed.error) };
  }

  const d = parsed.data;
  const resolvedPublishedAt = d.publishedAt
    ? new Date(d.publishedAt)
    : d.published
      ? new Date()
      : null;

  const data = {
    slug: d.slug,
    titleTr: d.titleTr,
    titleEn: d.titleEn || d.titleTr,
    excerptTr: d.excerptTr,
    excerptEn: d.excerptEn || d.excerptTr,
    contentTr: d.contentTr,
    contentEn: d.contentEn || d.contentTr,
    type: d.type,
    tags: d.tags,
    readingTimeMin: d.readingTimeMin,
    sourceName: d.type === 'NEWS' ? d.sourceName : null,
    sourceUrl: d.type === 'NEWS' ? d.sourceUrl : null,
    playgroundPreset: d.playgroundPreset,
    featured: d.featured,
    published: d.published,
    publishedAt: resolvedPublishedAt,
  };

  try {
    let oldSlug: string | undefined;
    let saved: { id: string; slug: string };
    if (d.id) {
      const existing = await prisma.post.findUnique({
        where: { id: d.id },
        select: { slug: true, publishedAt: true },
      });
      oldSlug = existing?.slug;
      saved = await prisma.post.update({
        where: { id: d.id },
        data: {
          ...data,
          publishedAt: data.publishedAt ?? existing?.publishedAt ?? null,
        },
        select: { id: true, slug: true },
      });
    } else {
      saved = await prisma.post.create({
        data,
        select: { id: true, slug: true },
      });
    }

    revalidatePublicSite({ postSlug: saved.slug, oldSlug });
    return { ok: true, status: 200, data: saved };
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      return {
        ok: false,
        status: 400,
        error: 'Bu slug başka bir yazıda zaten kullanılıyor.',
      };
    }
    return { ok: false, status: 500, error: 'Yazı kaydedilemedi.' };
  }
}

export async function deletePostAction(id: string): Promise<AdminActionResult> {
  const gate = await verifyAdminAndOrigin();
  if (!gate.ok) return gate;

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, status: 400, error: 'Geçersiz yazı ID.' };
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return { ok: false, status: 500, error: 'Database unavailable.' };
  }

  try {
    const deleted = await prisma.post.delete({
      where: { id },
      select: { slug: true },
    });
    revalidatePublicSite({ postSlug: deleted.slug });
    return { ok: true, status: 200 };
  } catch {
    return { ok: false, status: 500, error: 'Yazı silinemedi.' };
  }
}

export async function togglePostFlagAction(
  id: string,
  flag: 'published' | 'featured',
  value: boolean
): Promise<AdminActionResult> {
  const gate = await verifyAdminAndOrigin();
  if (!gate.ok) return gate;

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, status: 400, error: 'Geçersiz yazı ID.' };
  }
  if ((flag !== 'published' && flag !== 'featured') || typeof value !== 'boolean') {
    return { ok: false, status: 400, error: 'Geçersiz parametre.' };
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return { ok: false, status: 500, error: 'Database unavailable.' };
  }

  try {
    const existing = await prisma.post.findUnique({
      where: { id },
      select: { publishedAt: true },
    });
    const updated = await prisma.post.update({
      where: { id },
      data:
        flag === 'published'
          ? {
              published: value,
              ...(value && !existing?.publishedAt ? { publishedAt: new Date() } : {}),
            }
          : { featured: value },
      select: { slug: true },
    });
    revalidatePublicSite({ postSlug: updated.slug });
    return { ok: true, status: 200 };
  } catch {
    return { ok: false, status: 500, error: 'Durum güncellenemedi.' };
  }
}

export async function saveChangelogAction(
  rawInput: unknown
): Promise<AdminActionResult<{ id: string }>> {
  const gate = await verifyAdminAndOrigin();
  if (!gate.ok) return gate;

  const prisma = getPrismaClient();
  if (!prisma) {
    return { ok: false, status: 500, error: 'Database unavailable.' };
  }

  const parsed = adminChangelogSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, status: 400, error: firstZodIssue(parsed.error) };
  }

  const d = parsed.data;
  const data = {
    version: d.version,
    titleTr: d.titleTr,
    titleEn: d.titleEn || d.titleTr,
    summaryTr: d.summaryTr,
    summaryEn: d.summaryEn || d.summaryTr,
    detailsTr: d.detailsTr ?? null,
    detailsEn: d.detailsEn || d.detailsTr || null,
    type: d.type,
    tags: d.tags,
    published: d.published,
    releasedAt: new Date(d.releasedAt),
  };

  try {
    const saved = d.id
      ? await prisma.changelog.update({
          where: { id: d.id },
          data,
          select: { id: true },
        })
      : await prisma.changelog.create({
          data,
          select: { id: true },
        });
    revalidatePublicSite();
    return { ok: true, status: 200, data: saved };
  } catch {
    return { ok: false, status: 500, error: 'Günlük kaydı kaydedilemedi.' };
  }
}

export async function deleteChangelogAction(
  id: string
): Promise<AdminActionResult> {
  const gate = await verifyAdminAndOrigin();
  if (!gate.ok) return gate;

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, status: 400, error: 'Geçersiz günlük ID.' };
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return { ok: false, status: 500, error: 'Database unavailable.' };
  }

  try {
    await prisma.changelog.delete({ where: { id } });
    revalidatePublicSite();
    return { ok: true, status: 200 };
  } catch {
    return { ok: false, status: 500, error: 'Günlük kaydı silinemedi.' };
  }
}

export async function saveSiteNowAction(
  rawInput: unknown
): Promise<AdminActionResult> {
  const gate = await verifyAdminAndOrigin();
  if (!gate.ok) return gate;

  const prisma = getPrismaClient();
  if (!prisma) {
    return { ok: false, status: 500, error: 'Database unavailable.' };
  }

  const parsed = siteNowSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, status: 400, error: firstZodIssue(parsed.error) };
  }

  const d = parsed.data;
  const data = {
    activeProjectTr: d.activeProjectTr,
    activeProjectEn: d.activeProjectEn || d.activeProjectTr,
    activeProjectSlug: d.activeProjectSlug,
    activeProjectDescTr: d.activeProjectDescTr,
    activeProjectDescEn: d.activeProjectDescEn || d.activeProjectDescTr,
    progress: d.progress,
    readingTitle: d.readingTitle,
    readingAuthor: d.readingAuthor,
    readingUrl: d.readingUrl,
    movieTitle: d.movieTitle ?? '',
    movieDirectorYear: d.movieDirectorYear ?? '',
    languageName: d.languageName ?? '',
    languageNote: d.languageNote ?? '',
    learningTech: d.learningTech,
    learningNoteTr: d.learningNoteTr,
    learningNoteEn: d.learningNoteEn || d.learningNoteTr,
    statusNoteTr: d.statusNoteTr,
    statusNoteEn: d.statusNoteEn || d.statusNoteTr,
    statusMode: d.statusMode,
  };

  try {
    await prisma.siteNow.upsert({
      where: { slug: 'default' },
      update: data,
      create: { slug: 'default', ...data },
    });
    revalidatePublicSite();
    return { ok: true, status: 200 };
  } catch {
    return { ok: false, status: 500, error: 'Şu An kaydı güncellenemedi.' };
  }
}

export async function updateContactMessageStatusAction(
  id: string,
  status: MessageStatus
): Promise<AdminActionResult> {
  const gate = await verifyAdminAndOrigin();
  if (!gate.ok) return gate;

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, status: 400, error: 'Geçersiz mesaj ID.' };
  }
  if (status !== 'NEW' && status !== 'READ' && status !== 'ARCHIVED') {
    return { ok: false, status: 400, error: 'Geçersiz durum.' };
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return { ok: false, status: 500, error: 'Database unavailable.' };
  }

  try {
    await prisma.contactMessage.update({
      where: { id },
      data: { status },
    });
    revalidatePath('/admin');
    revalidatePath('/admin/mesajlar');
    return { ok: true, status: 200 };
  } catch {
    return { ok: false, status: 500, error: 'Mesaj durumu güncellenemedi.' };
  }
}

export async function deleteContactMessageAction(
  id: string
): Promise<AdminActionResult> {
  const gate = await verifyAdminAndOrigin();
  if (!gate.ok) return gate;

  if (!uuidSchema.safeParse(id).success) {
    return { ok: false, status: 400, error: 'Geçersiz mesaj ID.' };
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return { ok: false, status: 500, error: 'Database unavailable.' };
  }

  try {
    // Hard-delete per KVKK Art. 7 erasure obligation.
    await prisma.contactMessage.delete({ where: { id } });
    revalidatePath('/admin');
    revalidatePath('/admin/mesajlar');
    return { ok: true, status: 200 };
  } catch {
    return { ok: false, status: 500, error: 'Mesaj kalıcı olarak silinemedi.' };
  }
}

export async function signOutAdminAction(): Promise<void> {
  const sameOrigin = await isSameOriginHeaders();
  if (!sameOrigin) {
    redirect('/admin/login');
  }
  if (isSupabaseServerAuthConfigured()) {
    const supabase = await createSupabaseServerAuthClient();
    await supabase?.auth.signOut();
  }
  redirect('/admin/login');
}
