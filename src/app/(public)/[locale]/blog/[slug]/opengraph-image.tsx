import { ImageResponse } from 'next/og';
import { isValidLocale } from '@/lib/i18n';
import { getOgFonts } from '@/lib/og-fonts';
import { getPostBySlug } from '@/lib/repositories';
import { SITE_CONFIG } from '@/lib/site-config';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';
export const alt = 'Article Preview — CARBON // 01';

function clip(text: string, max: number): string {
  const clean = text.trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

export default async function BlogOpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const [{ locale, slug }, fonts] = await Promise.all([params, getOgFonts()]);
  const resolvedLocale = isValidLocale(locale) ? locale : 'tr';
  const safeSlug = /^[a-z0-9][a-z0-9_-]{0,159}$/i.test(slug) ? slug : null;
  const post = safeSlug ? await getPostBySlug(resolvedLocale, safeSlug) : null;

  const hasDisplay = fonts.some((f) => f.name === 'Space Grotesk');
  const hasMono = fonts.some((f) => f.name === 'JetBrains Mono');
  const displayFont = hasDisplay ? '"Space Grotesk", sans-serif' : 'monospace';
  const monoFont = hasMono ? '"JetBrains Mono", monospace' : 'monospace';

  const title = clip(post?.title ?? SITE_CONFIG.name, 78);
  const excerpt = clip(
    post?.excerpt ?? SITE_CONFIG.tagline[resolvedLocale],
    130
  );
  const badge = post ? `${post.type} · ${post.readingTimeMin} MIN` : 'WRITING';
  const tags = (post?.tags ?? []).slice(0, 4).map((t) => `#${t}`).join('  ');

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0a0b0c',
          color: '#f0ede6',
          padding: '64px',
          border: '2px solid rgba(240, 237, 230, 0.16)',
          fontFamily: monoFont,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '18px',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: '#8a8984',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '12px',
                height: '12px',
                backgroundColor: '#ff4d00',
              }}
            />
            <span style={{ color: '#ff4d00' }}>03 // {badge}</span>
          </div>
          <span>{SITE_CONFIG.handle}.dev</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontFamily: displayFont,
              fontSize: '56px',
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
              color: '#f0ede6',
              maxWidth: '1020px',
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: '21px',
              lineHeight: 1.4,
              color: '#8a8984',
              maxWidth: '940px',
            }}
          >
            {excerpt}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(240, 237, 230, 0.16)',
            paddingTop: '22px',
            fontSize: '18px',
            color: '#8a8984',
          }}
        >
          <span style={{ color: '#f0ede6' }}>{tags || SITE_CONFIG.name}</span>
          <span style={{ color: '#ff4d00' }}>CARBON // 01</span>
        </div>
      </div>
    ),
    {
      ...size,
      ...(fonts.length > 0 ? { fonts } : {}),
    }
  );
}
