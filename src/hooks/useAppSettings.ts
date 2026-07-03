import { useEffect, useState } from "react";

export type Lang = "en" | "hi" | "ta" | "te";

export const LANG_LABEL: Record<Lang, string> = {
  en: "English (India)",
  hi: "हिन्दी",
  ta: "தமிழ்",
  te: "తెలుగు",
};

const applyTheme = (dark: boolean) => {
  const root = document.documentElement;
  if (dark) root.classList.add("dark");
  else root.classList.remove("dark");
};

export function useDarkMode() {
  const [dark, setDark] = useState<boolean>(() => localStorage.getItem("rb.theme") === "dark");
  useEffect(() => {
    applyTheme(dark);
    localStorage.setItem("rb.theme", dark ? "dark" : "light");
  }, [dark]);
  return [dark, setDark] as const;
}

export function useLanguage() {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem("rb.lang") as Lang) || "en");
  useEffect(() => {
    localStorage.setItem("rb.lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);
  return [lang, setLang] as const;
}

// Init once at app boot
export function initAppSettings() {
  applyTheme(localStorage.getItem("rb.theme") === "dark");
  const lang = localStorage.getItem("rb.lang") || "en";
  document.documentElement.lang = lang;
}
