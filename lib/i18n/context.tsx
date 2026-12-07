"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { LanguageCode } from "@/lib/types";
import { TRANSLATIONS, type TranslationDictionary } from "./translations";

interface I18nContextValue {
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  t: TranslationDictionary;
  dir: "ltr" | "rtl";
}

const I18nContext = createContext<I18nContextValue>({
  lang: "en",
  setLang: () => {},
  t: TRANSLATIONS.en,
  dir: "ltr",
});

const STORAGE_KEY = "joy_car_rental_lang";

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
      if (saved && saved in TRANSLATIONS) {
        setLangState(saved);
      }
    } catch {
      // Ignore storage errors in private browsing
    }
  }, []);

  useEffect(() => {
    const dir = TRANSLATIONS[lang].meta.dir;
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang]);

  const setLang = (next: LanguageCode) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <I18nContext.Provider
      value={{
        lang,
        setLang,
        t: TRANSLATIONS[lang],
        dir: TRANSLATIONS[lang].meta.dir,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
