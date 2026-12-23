import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import { SITE_CONFIG } from '@/lib/site-config';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: `${SITE_CONFIG.name} — ${SITE_CONFIG.handle}`,
    template: `%s | ${SITE_CONFIG.handle}`,
  },
  description: SITE_CONFIG.tagline.tr,
  authors: [{ name: SITE_CONFIG.name, url: SITE_CONFIG.siteUrl }],
  creator: SITE_CONFIG.handle,
  alternates: {
    types: {
      'application/rss+xml': '/rss.xml',
    },
  },
};

export const viewport: Viewport = {
  themeColor: '#0a0b0c',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetBrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="bg-[#0a0b0c] font-sans text-[#f0ede6] antialiased selection:bg-[#ff4d00] selection:text-[#0a0b0c] overflow-x-clip">
        <div className="carbon-grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
