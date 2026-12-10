/**
 * Slugs del sprint de CTR (SPEC 30). El bloque Quick answer vive solo aquí;
 * el resto de fichas sirve de control.
 */
export const QUICK_ANSWER_STORIES = [
  "michael-jackson/smooth-criminal",
  "nirvana/polly",
  "michael-jackson/we-are-the-world",
  "guns-n-roses/patience",
  "queen/killer-queen",
] as const;

export type QuickAnswerFaqs = {
  author: string;
  meaning: string;
  facts: string;
  lyrics: string;
};

export type QuickAnswerStory = {
  subtitle: string | null;
  faqs: QuickAnswerFaqs | null;
};

export function isQuickAnswerStory(band: string, song: string): boolean {
  const key = `${band}/${song}`;
  return (QUICK_ANSWER_STORIES as readonly string[]).includes(key);
}

/** Primeras `max` frases, sin HTML ni espacios de más. */
export function firstSentences(text: string | null | undefined, max = 3): string {
  if (!text) return "";
  const normalized = text
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) return "";

  const sentences = normalized.match(/[^.!?]+[.!?]+/g) ?? [normalized];
  return sentences
    .slice(0, max)
    .map((sentence) => sentence.trim())
    .join(" ");
}

export function quickAnswerText(story: QuickAnswerStory): {
  subtitle: string | null;
  answer: string | null;
} {
  const subtitle = story.subtitle?.trim() || null;
  const answer = firstSentences(story.faqs?.meaning, 3) || null;
  return { subtitle, answer };
}
