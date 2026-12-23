'use client';

import * as React from 'react';
import { getDictionary, type Dictionary } from '@/lib/i18n';
import type { Locale } from '@/types/content';

interface LanguageContextValue {
  locale: Locale;
  dict: Dictionary;
}

const LanguageContext = React.createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const value = React.useMemo<LanguageContextValue>(
    () => ({
      locale,
      dict: getDictionary(locale),
    }),
    [locale]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = React.useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider.');
  }
  return context;
}
