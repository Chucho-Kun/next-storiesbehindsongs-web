import type { StoryDetail } from "@/db/queries";
import { getOtherStoriesByBand } from "@/db/queries";
import { StoryCard } from "@/shared/ui/StoryCard";

const CONTEXT_LIMIT = 3;

/** Enlaces contextuales después del cuerpo; no sustituye a Related Songs. */
export async function StoryContextLinks({ story }: { story: StoryDetail }) {
  const stories = await getOtherStoriesByBand(story.band.slug, story.id, CONTEXT_LIMIT);
  if (stories.length === 0) return null;

  return (
    <section aria-labelledby="more-from-band">
      <div className="border-t-2 border-title pt-3">
        <h2 id="more-from-band" className="text-2xl font-bold text-title">
          More stories from {story.band.name}
        </h2>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-3">
        {stories.map((related) => (
          <StoryCard key={related.id} story={related} />
        ))}
      </div>
    </section>
  );
}
