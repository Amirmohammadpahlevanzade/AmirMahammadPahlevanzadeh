import * as React from 'react';

export type Language = 'en' | 'fa';
export type TextDirection = 'ltr' | 'rtl';

interface LanguageContextValue {
  language: Language;
  dir: TextDirection;
  isRtl: boolean;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
}

const STORAGE_KEY = 'lang';

const DEFAULT_CONTEXT: LanguageContextValue = {
  language: 'en',
  dir: 'ltr',
  isRtl: false,
  setLanguage: () => {},
  toggleLanguage: () => {},
};

const LanguageContext = React.createContext<LanguageContextValue | null>(null);

function readInitialLanguage(): Language {
  if (typeof window === 'undefined') {
    return 'en';
  }

  try {
    const queryLang = new URLSearchParams(window.location.search).get('lang');
    if (queryLang === 'fa' || queryLang === 'en') {
      return queryLang;
    }

    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'fa' || stored === 'en' ? stored : 'en';
  } catch {
    return 'en';
  }
}

function applyLanguageToDocument(language: Language) {
  if (typeof document === 'undefined') {
    return;
  }

  const root = document.documentElement;
  root.lang = language;
  root.dir = language === 'fa' ? 'rtl' : 'ltr';
}

interface LanguageProviderProps {
  children: React.ReactNode;
  initialLanguage?: Language;
}

/**
 * Provides bilingual English / Persian state (default: 'en') backed by localStorage
 * and URL query (?lang=fa|en), syncing <html lang> and <html dir> before paint.
 */
export function LanguageProvider({
  children,
  initialLanguage,
}: LanguageProviderProps) {
  const [language, setLanguageState] = React.useState<Language>(
    () => initialLanguage ?? readInitialLanguage()
  );

  React.useLayoutEffect(() => {
    applyLanguageToDocument(language);
  }, [language]);

  const setLanguage = React.useCallback((nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    applyLanguageToDocument(nextLanguage);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLanguage);
    } catch {
      // Ignore storage write failures in restricted browsing contexts
    }
  }, []);

  const toggleLanguage = React.useCallback(() => {
    setLanguage(language === 'en' ? 'fa' : 'en');
  }, [language, setLanguage]);

  const value = React.useMemo<LanguageContextValue>(
    () => ({
      language,
      dir: language === 'fa' ? 'rtl' : 'ltr',
      isRtl: language === 'fa',
      setLanguage,
      toggleLanguage,
    }),
    [language, setLanguage, toggleLanguage]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

/**
 * Returns the active language context, falling back cleanly to English LTR
 * when components are rendered standalone outside LanguageProvider (e.g. unit tests).
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage(): LanguageContextValue {
  const context = React.useContext(LanguageContext);
  return context ?? DEFAULT_CONTEXT;
}
