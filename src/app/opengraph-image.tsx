import { ImageResponse } from 'next/og';
import { getOgFonts } from '@/lib/og-fonts';
import { SITE_CONFIG } from '@/lib/site-config';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';
export const alt = `${SITE_CONFIG.name} — CARBON // 01`;

export default async function OpenGraphImage() {
  const fonts = await getOgFonts();
  const hasDisplay = fonts.some((f) => f.name === 'Space Grotesk');
  const hasMono = fonts.some((f) => f.name === 'JetBrains Mono');
  const displayFont = hasDisplay ? '"Space Grotesk", sans-serif' : 'monospace';
  const monoFont = hasMono ? '"JetBrains Mono", monospace' : 'monospace';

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
            fontSize: '20px',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: '#8a8984',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '14px',
                height: '14px',
                backgroundColor: '#ff4d00',
              }}
            />
            <span style={{ color: '#f0ede6' }}>CARBON // 01</span>
          </div>
          <span>{SITE_CONFIG.location}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: '22px',
              color: '#ff4d00',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
            }}
          >
            {SITE_CONFIG.name}
          </div>
          <div
            style={{
              fontFamily: displayFont,
              fontSize: '78px',
              fontWeight: 700,
              lineHeight: 0.96,
              letterSpacing: '-0.04em',
              color: '#f0ede6',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <span>HARD GEOMETRY,</span>
            <span>ZERO NOISE.</span>
          </div>
          <div
            style={{
              fontSize: '22px',
              color: '#8a8984',
              maxWidth: '900px',
              lineHeight: 1.4,
            }}
          >
            Full Stack Developer & Mobile Developer · Web · Mobile · Systems
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(240, 237, 230, 0.16)',
            paddingTop: '24px',
            fontSize: '18px',
            color: '#8a8984',
          }}
        >
          <span>{SITE_CONFIG.handle}.dev</span>
          <span style={{ color: '#ff4d00' }}>
            37.00° N 35.32° E · 40.76° N 30.38° E
          </span>
        </div>
      </div>
    ),
    {
      ...size,
      ...(fonts.length > 0 ? { fonts } : {}),
    }
  );
}
