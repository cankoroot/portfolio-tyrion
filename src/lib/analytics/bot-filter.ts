import 'server-only';
import type { DeviceClass } from '@/types/analytics';

const BOT_PATTERNS = [
  'bot',
  'crawler',
  'spider',
  'headless',
  'lighthouse',
  'pagespeed',
  'gtmetrix',
  'curl/',
  'wget/',
  'python-requests',
  'python-urllib',
  'go-http-client',
  'axios/',
  'node-fetch',
  'undici',
  'vercel-screenshot',
  'facebookexternalhit',
  'whatsapp',
  'twitterbot',
  'slackbot',
  'discordbot',
  'telegrambot',
  'linkedinbot',
  'bingpreview',
  'googlebot',
  'yandexbot',
  'ahrefs',
  'semrush',
  'mj12bot',
  'uptimerobot',
  'pingdom',
];

export function isLikelyBot(userAgent: string | null): boolean {
  if (!userAgent) {
    return false;
  }
  const lower = userAgent.toLowerCase();
  for (const pattern of BOT_PATTERNS) {
    if (lower.includes(pattern)) {
      return true;
    }
  }
  return false;
}

export function detectDeviceClass(userAgent: string | null): DeviceClass {
  if (!userAgent) {
    return 'DESKTOP';
  }
  const lower = userAgent.toLowerCase();

  if (
    lower.includes('ipad') ||
    lower.includes('tablet') ||
    (lower.includes('android') && !lower.includes('mobile'))
  ) {
    return 'TABLET';
  }

  if (
    lower.includes('mobi') ||
    lower.includes('iphone') ||
    lower.includes('ipod') ||
    lower.includes('android')
  ) {
    return 'MOBILE';
  }

  return 'DESKTOP';
}
