/**
 * Slugs con bloque Quick answer: sprint de CTR (SPEC 30) y ampliación de la
 * Prioridad 1 en fichas fuera de la ventana experimental (2026-12-14).
 */
export const QUICK_ANSWER_STORIES = [
  "michael-jackson/smooth-criminal",
  "nirvana/polly",
  "michael-jackson/we-are-the-world",
  "guns-n-roses/patience",
  "queen/killer-queen",
  "led-zeppelin/black-dog",
  "nirvana/territorial-pissings",
  "michael-jackson/thriller",
  "the-beatles/love-me-do",
] as const;

/**
 * Respuestas directas para la ampliación fuera del sprint. Se mantienen aquí
 * para no tocar `faqs.meaning` ni el cuerpo antes de que se apliquen los lotes
 * editoriales pendientes.
 */
export const QUICK_ANSWER_OVERRIDES: Record<string, string> = {
  "led-zeppelin/black-dog":
    "The lyrics are about desire and a woman who is no good for the singer. The title has nothing to do with the words: it came from a black Labrador that wandered the grounds at Headley Grange.",
  "nirvana/territorial-pissings":
    "Cobain wrote Territorial Pissings as an attack on machismo, sexism and violence, and as a statement of his own alienation. The “Get Together” intro is a sarcastic contrast to the punk assault that follows.",
  "michael-jackson/thriller":
    "Thriller is a playful horror song about monsters, night creatures and the thrill of fear. Rod Temperton wrote it (originally as “Starlight”), Quincy Jones produced it, and Vincent Price's spoken section turned it into a Halloween ritual.",
  "the-beatles/love-me-do":
    "Love Me Do is a straightforward declaration of love, written by Paul McCartney and John Lennon and produced by George Martin. Released in 1962, it was the Beatles' debut single and went through three drummers—Pete Best, Ringo Starr and Andy White—before its final release.",
};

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

export function quickAnswerText(
  story: QuickAnswerStory,
  key?: string,
): {
  subtitle: string | null;
  answer: string | null;
} {
  const subtitle = story.subtitle?.trim() || null;
  const override = key ? QUICK_ANSWER_OVERRIDES[key] : undefined;
  const answer = override ?? (firstSentences(story.faqs?.meaning, 3) || null);
  return { subtitle, answer };
}
