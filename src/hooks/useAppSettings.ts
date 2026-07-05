import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "hi" | "ta" | "te";

export const LANG_LABEL: Record<Lang, string> = {
  en: "English (India)",
  hi: "हिन्दी",
  ta: "தமிழ்",
  te: "తెలుగు",
};

/* ---------- Translation dictionary ---------- */
const DICT: Record<string, Record<Lang, string>> = {
  // Nav
  "nav.dashboard":      { en: "Dashboard",       hi: "डैशबोर्ड",       ta: "டாஷ்போர்டு",     te: "డాష్‌బోర్డ్" },
  "nav.book":           { en: "Book a Ride",     hi: "राइड बुक करें",   ta: "பயணம் பதிவு",     te: "రైడ్ బుక్ చేయండి" },
  "nav.post":           { en: "Post a Ride",     hi: "राइड पोस्ट करें", ta: "பயணம் இடு",      te: "రైడ్ పోస్ట్" },
  "nav.myrides":        { en: "My Rides",        hi: "मेरी राइड्स",     ta: "என் பயணங்கள்",   te: "నా రైడ్‌లు" },
  "nav.track":          { en: "Track Ride",      hi: "राइड ट्रैक करें", ta: "பயணத்தை கண்காணி", te: "రైడ్ ట్రాక్" },
  "nav.payments":       { en: "Payments",        hi: "भुगतान",         ta: "பணம் செலுத்தல்", te: "చెల్లింపులు" },
  "nav.rewards":        { en: "Rewards",         hi: "पुरस्कार",       ta: "வெகுமதிகள்",     te: "బహుమతులు" },
  "nav.captain":        { en: "Become Captain",  hi: "कैप्टन बनें",     ta: "கேப்டன் ஆகுங்கள்", te: "కెప్టెన్ కావండి" },
  "nav.profile":        { en: "Profile",         hi: "प्रोफ़ाइल",      ta: "சுயவிவரம்",       te: "ప్రొఫైల్" },
  "nav.settings":       { en: "Settings",        hi: "सेटिंग्स",        ta: "அமைப்புகள்",     te: "సెట్టింగ్‌లు" },
  "nav.support":        { en: "Support",         hi: "सहायता",         ta: "ஆதரவு",          te: "మద్దతు" },
  "nav.logout":         { en: "Logout",          hi: "लॉगआउट",         ta: "வெளியேறு",       te: "లాగ్ అవుట్" },

  // Settings
  "s.title":            { en: "Settings",           hi: "सेटिंग्स",              ta: "அமைப்புகள்",           te: "సెట్టింగ్‌లు" },
  "s.pref":             { en: "Preferences",        hi: "प्राथमिकताएँ",         ta: "விருப்பங்கள்",          te: "ప్రాధాన్యతలు" },
  "s.notif":            { en: "Push notifications", hi: "पुश सूचनाएँ",           ta: "புஷ் அறிவிப்புகள்",    te: "పుష్ నోటిఫికేషన్‌లు" },
  "s.notif.desc":       { en: "Ride requests, updates, reminders", hi: "राइड अनुरोध, अपडेट, रिमाइंडर", ta: "பயண கோரிக்கைகள், புதுப்பிப்புகள்", te: "రైడ్ అభ్యర్థనలు, అప్‌డేట్‌లు" },
  "s.dark":             { en: "Dark mode",          hi: "डार्क मोड",             ta: "இருள் பயன்முறை",       te: "డార్క్ మోడ్" },
  "s.on":               { en: "On",                 hi: "चालू",                  ta: "இயக்கம்",              te: "ఆన్" },
  "s.off":              { en: "Off",                hi: "बंद",                   ta: "நிறுத்தம்",            te: "ఆఫ్" },
  "s.language":         { en: "Language",           hi: "भाषा",                  ta: "மொழி",                te: "భాష" },
  "s.account":          { en: "Account",            hi: "खाता",                  ta: "கணக்கு",              te: "ఖాతా" },
  "s.privacy":          { en: "Privacy & security", hi: "गोपनीयता व सुरक्षा",    ta: "தனியுரிமை & பாதுகாப்பு", te: "గోప్యత & భద్రత" },
  "s.privacy.desc":     { en: "Manage data, blocked users", hi: "डेटा, ब्लॉक किए गए यूज़र प्रबंधित करें", ta: "தரவை நிர்வகிக்கவும்", te: "డేటాను నిర్వహించండి" },
  "s.open":             { en: "Open",               hi: "खोलें",                 ta: "திற",                 te: "తెరవండి" },
  "s.signout":          { en: "Sign out",           hi: "साइन आउट",              ta: "வெளியேறு",             te: "సైన్ అవుట్" },
  "s.signout.desc":     { en: "Log out of this device", hi: "इस डिवाइस से लॉग आउट", ta: "இந்த சாதனத்திலிருந்து வெளியேறு", te: "ఈ పరికరం నుండి లాగ్ అవుట్" },
  "s.delete":           { en: "Delete account",     hi: "खाता हटाएँ",             ta: "கணக்கை நீக்கு",         te: "ఖాతాను తొలగించండి" },
  "s.delete.desc":      { en: "Permanently remove your account", hi: "अपना खाता स्थायी रूप से हटाएँ", ta: "உங்கள் கணக்கை நிரந்தரமாக நீக்கு", te: "మీ ఖాతాను శాశ్వతంగా తొలగించండి" },
  "s.request":          { en: "Request",            hi: "अनुरोध",                ta: "கோரிக்கை",             te: "అభ్యర్థన" },

  // Support
  "sp.title":           { en: "Help & Support",     hi: "सहायता व समर्थन",       ta: "உதவி & ஆதரவு",         te: "సహాయం & మద్దతు" },
  "sp.call":            { en: "Call us",            hi: "कॉल करें",              ta: "எங்களை அழையுங்கள்",    te: "మాకు కాల్ చేయండి" },
  "sp.email":           { en: "Email",              hi: "ईमेल",                  ta: "மின்னஞ்சல்",           te: "ఇమెయిల్" },
  "sp.chat":            { en: "Live chat",          hi: "लाइव चैट",              ta: "நேரலை அரட்டை",         te: "ప్రత్యక్ష చాట్" },
  "sp.chat.status":     { en: "Online now · avg reply 2 min", hi: "अभी ऑनलाइन · औसत उत्तर 2 मि", ta: "இப்போது ஆன்லைன்", te: "ఇప్పుడు ఆన్‌లైన్" },
  "sp.faq":             { en: "Frequently asked",   hi: "अक्सर पूछे जाने वाले",   ta: "அடிக்கடி கேள்விகள்",  te: "తరచుగా అడిగేవి" },
  "sp.msg":             { en: "Send us a message",  hi: "हमें संदेश भेजें",       ta: "எங்களுக்கு செய்தி அனுப்பு", te: "మాకు సందేశం పంపండి" },
  "sp.msg.placeholder": { en: "Describe your issue…", hi: "अपनी समस्या बताएं…",   ta: "உங்கள் பிரச்சனையை விவரி…", te: "మీ సమస్యను వివరించండి…" },
  "sp.send":            { en: "Send message",       hi: "संदेश भेजें",           ta: "செய்தி அனுப்பு",        te: "సందేశం పంపు" },
  "sp.type":            { en: "Type a message…",    hi: "संदेश टाइप करें…",       ta: "செய்தியை உள்ளிடு…",     te: "సందేశం టైప్ చేయండి…" },
};

export function t(key: string, lang: Lang): string {
  return DICT[key]?.[lang] ?? DICT[key]?.en ?? key;
}

/* ---------- Theme ---------- */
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

/* ---------- Language context (so all components re-render on change) ---------- */
type LangCtx = { lang: Lang; setLang: (l: Lang) => void; t: (key: string) => string };
const LanguageContext = createContext<LangCtx | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(
    () => (localStorage.getItem("rb.lang") as Lang) || "en"
  );
  useEffect(() => {
    localStorage.setItem("rb.lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const value: LangCtx = {
    lang,
    setLang: setLangState,
    t: (key: string) => t(key, lang),
  };
  return createElement(LanguageContext.Provider, { value }, children);
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    // Fallback (no provider) — behave like a no-op
    const lang = (localStorage.getItem("rb.lang") as Lang) || "en";
    return [lang, (() => {}) as (l: Lang) => void] as const;
  }
  return [ctx.lang, ctx.setLang] as const;
}

export function useT() {
  const ctx = useContext(LanguageContext);
  const lang = ctx?.lang ?? ((localStorage.getItem("rb.lang") as Lang) || "en");
  return (key: string) => t(key, lang);
}

/* ---------- Init at boot ---------- */
export function initAppSettings() {
  applyTheme(localStorage.getItem("rb.theme") === "dark");
  const lang = localStorage.getItem("rb.lang") || "en";
  document.documentElement.lang = lang;
}
