// SPDX-License-Identifier: MIT
// i18n: EN + DE UI catalogs complete at launch; ES/FR placeholder namespaces (§5.9).
import { createContext, useContext, useState, type ReactNode } from "react";
import en from "content/i18n/en.json";
import de from "content/i18n/de.json";

const catalogs: Record<string, Record<string, string>> = { en, de };

const I18nCtx = createContext<{ t: (key: string, vars?: Record<string, string | number>) => string; lang: string; setLang: (l: string) => void }>({
  t: (k) => k, lang: "en", setLang: () => {},
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState(() => localStorage.getItem("commitadel:lang") ?? "en");
  const setLang = (l: string) => { localStorage.setItem("commitadel:lang", l); setLangState(l); };
  const t = (key: string, vars?: Record<string, string | number>) => {
    const s = catalogs[lang]?.[key] ?? catalogs.en[key] ?? key;
    if (!vars) return s;
    return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
  };
  return <I18nCtx.Provider value={{ t, lang, setLang }}>{children}</I18nCtx.Provider>;
}

export function useI18n() { return useContext(I18nCtx); }
