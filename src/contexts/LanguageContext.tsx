'use client';

import * as React from 'react';
import { mergeDictionary, type Dictionary } from '@/lib/i18n';
import type { CopyOverrides, Locale } from '@/types/content';

interface LanguageContextValue {
  locale: Locale;
  dict: Dictionary;
}

const LanguageContext = React.createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  locale,
  copyOverrides,
  children,
}: {
  locale: Locale;
  copyOverrides?: CopyOverrides | null;
  children: React.ReactNode;
}) {
  const value = React.useMemo<LanguageContextValue>(
    () => ({
      locale,
      dict: mergeDictionary(locale, copyOverrides),
    }),
    [locale, copyOverrides]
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
