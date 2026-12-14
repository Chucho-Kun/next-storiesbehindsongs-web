import type { StoryDetail } from "@/db/queries";
import { isQuickAnswerStory, quickAnswerText } from "@/lib/story-quick-answer";

/**
 * Respuesta directa para el sprint de CTR (SPEC 30): subtítulo + primeras
 * frases de `faqs.meaning`. Solo se monta en las 5 fichas del sprint; el resto
 * de fichas queda como control.
 */
export function StoryQuickAnswer({ story }: { story: StoryDetail }) {
  if (!isQuickAnswerStory(story.band.slug, story.slug)) return null;

  const { subtitle, answer } = quickAnswerText(story, `${story.band.slug}/${story.slug}`);
  if (!subtitle && !answer) return null;

  return (
    <section
      aria-labelledby="quick-answer"
      className="mb-4 rounded-lg bg-white p-4 sm:p-6"
    >
      <h2 id="quick-answer" className="mb-4 text-2xl font-bold text-title">
        Quick answer
      </h2>
      {subtitle && (
        <p className="text-lg font-semibold leading-snug text-neutral-900">{subtitle}</p>
      )}
      {answer && <p className="mt-2 leading-relaxed text-neutral-700">{answer}</p>}
    </section>
  );
}
