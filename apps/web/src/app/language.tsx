import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { JSX } from "react";
import { storageGet, storageSet } from "../components/shared/safeStorage";
import { siteChinese } from "./siteChinese";
import { siteMessages, type SiteSay } from "./siteMessages";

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
  /** A sentence with a name or a number in it, by its id: see siteMessages.ts. */
  say: SiteSay;
}

/** `say` in one language: the sentence's own function, handed what goes into it. */
function sayIn(language: Language): SiteSay {
  const messages = siteMessages[language];
  return (id, params) => messages[id](params);
}

const LanguageContext = createContext<LanguageValue>({ language: "en", setLanguage: () => undefined, t: (text) => text, say: sayIn("en") });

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
    () => ({ language, setLanguage, t: (text) => (language === "zh" ? (siteChinese(text) ?? text) : text), say: sayIn(language) }),
    [language, setLanguage]
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageValue {
  return useContext(LanguageContext);
}
