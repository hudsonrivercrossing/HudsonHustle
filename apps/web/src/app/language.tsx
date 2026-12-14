import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { storageGet, storageSet } from "../components/shared/safeStorage";
import { siteChinese } from "./siteChinese";

/** The languages the interface can be read in. */
export type Language = "en" | "zh";

const LANGUAGE_KEY = "hudson-hustle-language";

/** The language chosen on this device, or the browser's when none has been chosen. */
export function readLanguage(): Language {
  const stored = storageGet(LANGUAGE_KEY);
  if (stored === "en" || stored === "zh") {
    return stored;
  }
  const browser = typeof navigator === "undefined" ? "" : (navigator.language ?? "");
  return browser.toLowerCase().startsWith("zh") ? "zh" : "en";
}

interface LanguageValue {
  language: Language;
  setLanguage: (language: Language) => void;
  /**
   * A sentence of the interface in the chosen language. Sentences are written once, in English,
   * where they are used; one with no Chinese yet is shown in English, so nothing is ever blank.
   */
  t: (text: string) => string;
}

const LanguageContext = createContext<LanguageValue>({ language: "en", setLanguage: () => undefined, t: (text) => text });

export function LanguageProvider({ children }: { children: ReactNode }): JSX.Element {
  const [language, setLanguageState] = useState<Language>(readLanguage);
  const setLanguage = useCallback((next: Language) => {
    storageSet(LANGUAGE_KEY, next);
    setLanguageState(next);
  }, []);
  useEffect(() => {
    document.documentElement.lang = language === "zh" ? "zh-Hans" : "en";
  }, [language]);
  const value = useMemo<LanguageValue>(
    () => ({ language, setLanguage, t: (text) => (language === "zh" ? (siteChinese(text) ?? text) : text) }),
    [language, setLanguage]
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageValue {
  return useContext(LanguageContext);
}
