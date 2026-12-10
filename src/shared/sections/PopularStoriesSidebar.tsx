import { getPopularStories } from "@/db/queries";
import { AdSlot } from "@/shared/analytics/AdSlot";
import { SidebarStoryCard } from "@/shared/ui/SidebarStoryCard";

export async function PopularStoriesSidebar({
  excludeId,
  adSlot,
}: {
  excludeId: number;
  adSlot?: string;
}) {
  const stories = await getPopularStories(8, 0, excludeId);
  if (stories.length === 0) return null;

  return (
    <aside className="border border-neutral-200 bg-white">
      <div className="h-1.5 bg-[var(--title-red)]" />
      <h2 className="px-4 py-4 text-center text-lg font-bold uppercase tracking-wide text-neutral-700">
        Most Popular Stories
      </h2>
      <div className="divide-y divide-neutral-200 border-t border-neutral-200">
        {stories.map((story, index) => (
          <div key={story.id}>
            <SidebarStoryCard story={story} />
            {index === 1 && adSlot ? (
              <AdSlot
                slot={adSlot}
                minHeight="250px"
                label="Sidebar advertisement"
                className="hidden border-t border-neutral-200 p-3 md:block"
              />
            ) : null}
          </div>
        ))}
      </div>
    </aside>
  );
}
