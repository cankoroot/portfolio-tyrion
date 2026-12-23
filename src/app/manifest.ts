import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Burak "cankoroot" Yaldız — Portfolio & Engineering Journal',
    short_name: 'cankoroot',
    description:
      'Creative Developer, Full-Stack & Systems Architecture Portfolio, Technical Blog & Changelog',
    start_url: '/tr',
    display: 'standalone',
    background_color: '#0a0b0c',
    theme_color: '#0a0b0c',
    icons: [
      {
        src: '/favicon.ico',
        sizes: '32x32',
        type: 'image/x-icon',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
