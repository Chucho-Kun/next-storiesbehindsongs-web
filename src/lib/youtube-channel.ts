export const CHANNEL_URLS = {
  es: "https://www.youtube.com/@WhatAShowMexico",
  en: "https://www.youtube.com/@StoriesBehindTheSongs",
} as const;

/** Español → canal en español; cualquier otro idioma → canal en inglés. */
export function channelUrlFor(language: string): string {
  return language === "es" ? CHANNEL_URLS.es : CHANNEL_URLS.en;
}
