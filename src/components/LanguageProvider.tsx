import { useCallback, useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { LanguageContext, UI_COPY, useLanguage, type Lang } from '@/lib/i18n';

const STORAGE_KEY = 'portfolio_lang';
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener('storage', onStorage);
  };
}

function getClientSnapshot(): Lang {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === 'id' ? 'id' : 'en';
  } catch {
    return 'en';
  }
}

function getServerSnapshot(): Lang {
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage restrictions
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
    listeners.forEach((cb) => cb());
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: UI_COPY[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function LanguageSwitch({ className }: { className?: string }) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className={className ? `lang-switch ${className}` : 'lang-switch'}
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        className={`lang-switch__btn ${lang === 'en' ? 'is-active' : ''}`.trim()}
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
      >
        EN
      </button>
      <button
        type="button"
        className={`lang-switch__btn ${lang === 'id' ? 'is-active' : ''}`.trim()}
        onClick={() => setLang('id')}
        aria-pressed={lang === 'id'}
      >
        ID
      </button>
    </div>
  );
}
