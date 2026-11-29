import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { LanguageCode } from '../types';
import { translateKey } from '../services/i18n';

const STORAGE_KEY = 'yogya.lang';
const LEGACY_STORAGE_KEY = 'yogya_lang';

interface LanguageContextType {
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  t: (
    key: string,
    paramsOrFallback?: Record<string, string | number> | string,
    fallback?: string
  ) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function isValidLang(value: string | null): value is LanguageCode {
  return value === 'en' || value === 'hi' || value === 'bn';
}

export function getInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'en';
  try {
    const primary = localStorage.getItem(STORAGE_KEY);
    if (isValidLang(primary)) return primary;

    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (isValidLang(legacy)) {
      localStorage.setItem(STORAGE_KEY, legacy);
      return legacy;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>(() => getInitialLanguage());

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch {
        // Ignore storage errors
      }
    }
  }, [lang]);

  const setLang = useCallback((nextLang: LanguageCode) => {
    if (!isValidLang(nextLang)) return;
    setLangState(nextLang);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = nextLang;
    }
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, nextLang);
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const t = useCallback(
    (
      key: string,
      paramsOrFallback?: Record<string, string | number> | string,
      fallback?: string
    ): string => {
      const params =
        paramsOrFallback && typeof paramsOrFallback === 'object' ? paramsOrFallback : undefined;
      const fallbackText =
        typeof paramsOrFallback === 'string' ? paramsOrFallback : fallback ?? '';
      const resolved = translateKey(key, lang, params);
      if (resolved) return resolved;
      return fallbackText;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useI18n(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useI18n must be used within a LanguageProvider');
  }
  return context;
}
