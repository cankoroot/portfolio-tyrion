'use client';

import * as React from 'react';
import type { Locale } from '@/types/content';

export function LocaleHtmlSync({ locale }: { locale: Locale }) {
  React.useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return null;
}
