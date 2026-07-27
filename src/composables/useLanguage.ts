import { ref } from "vue";

/** Languages supported across the app (mirrors the Profile screen list). */
export const LANGUAGES = [
  "English",
  "Hindi",
  "Bengali",
  "Assamese",
  "Gujarati",
  "Kannada",
  "Malayalam",
  "Marathi",
  "Odia",
  "Punjabi",
  "Tamil",
  "Telugu",
  "Manipuri",
  "Urdu",
] as const;

export type Language = (typeof LANGUAGES)[number];

const STORAGE_KEY = "app-language";

function readStored(): Language {
  if (typeof localStorage === "undefined") return "English";
  const raw = localStorage.getItem(STORAGE_KEY);
  return (LANGUAGES as readonly string[]).includes(raw ?? "")
    ? (raw as Language)
    : "English";
}

/**
 * App-wide language selection, persisted to localStorage so the choice made on
 * the public awareness pages carries into login and the wallet. Kept as a
 * module-level singleton ref so every caller shares the same reactive value.
 */
const language = ref<Language>(readStored());

export function useLanguage() {
  function setLanguage(lang: Language) {
    language.value = lang;
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, lang);
    }
  }

  return { language, languages: LANGUAGES, setLanguage };
}
