import type { StoryDetail } from "@/db/queries";
import { getRelatedStories } from "@/db/queries";
import { StoryCard } from "@/shared/ui/StoryCard";

const RELATED_LIMIT = 10;

export async function RelatedSongs({ story }: { story: StoryDetail }) {
  const stories = await getRelatedStories(
    story.id,
    story.tags.map((tag) => tag.slug),
    RELATED_LIMIT,
  );
  if (stories.length === 0) return null;

  return (
    <section>
      <div className="border-t-2 border-title pt-3">
        <h2 className="text-2xl font-bold text-title">Related Songs</h2>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-3">
        {stories.map((related) => (
          <StoryCard key={related.id} story={related} />
        ))}
      </div>
    </section>
  );
}
