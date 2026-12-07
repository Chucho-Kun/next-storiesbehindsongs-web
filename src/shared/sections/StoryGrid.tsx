"use client";

import { Fragment, useRef, useState, useTransition } from "react";
import type { StoryCard as StoryCardData } from "@/db/queries";
import { trackEvent } from "@/lib/analytics";
import { AdSlot } from "@/shared/analytics/AdSlot";
import { StoryCard } from "@/shared/ui/StoryCard";

const PAGE_SIZE = 20;

export function StoryGrid({
  title,
  subtitle,
  baseUrl,
  initialStories,
  emptyMessage,
  inFeedSlot,
  inFeedLayoutKey,
  inFeedAfter = 10,
}: {
  title: string;
  subtitle?: string;
  /** API endpoint (with its own query params) that this grid paginates against;
   * `&offset=N` is appended on each "View More" click. */
  baseUrl: string;
  initialStories: StoryCardData[];
  emptyMessage?: string;
  /** Bloque in-feed de AdSense; se inserta como una tarjeta más del grid. */
  inFeedSlot?: string;
  inFeedLayoutKey?: string;
  /** Posición después de la cual aparece el in-feed (1-based). */
  inFeedAfter?: number;
}) {
  const [stories, setStories] = useState(initialStories);
  const [hasMore, setHasMore] = useState(initialStories.length === PAGE_SIZE);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  // El offset avanza con el tamaño crudo de cada respuesta: si se derivara de
  // la lista filtrada, el siguiente «View More» repetiría filas ya consumidas.
  const offsetRef = useRef(initialStories.length);

  function loadMore() {
    startTransition(async () => {
      setError(null);

      try {
        const offset = offsetRef.current;
        const response = await fetch(`${baseUrl}&offset=${offset}`);
        if (!response.ok) {
          throw new Error(`Request failed with ${response.status}`);
        }

        const data: { stories: StoryCardData[] } = await response.json();
        offsetRef.current += data.stories.length;
        trackEvent("view_more", {
          section: title,
          offset,
          results_returned: data.stories.length,
        });
        setStories((prev) => {
          const visibleIds = new Set(prev.map((story) => story.id));
          return [...prev, ...data.stories.filter((story) => !visibleIds.has(story.id))];
        });
        setHasMore(data.stories.length === PAGE_SIZE);
      } catch {
        setError("Couldn't load more stories. Check your connection and try again.");
      }
    });
  }

  return (
    <section className="mx-auto max-w-[1440px] px-6 py-10 sm:px-10">
      <div className="border-t-2 border-title pt-3">
        <h2 className="text-base font-bold text-neutral-900">{title}</h2>
        {subtitle && <p className="mt-1 text-[13px] text-neutral-500">{subtitle}</p>}
      </div>
      {stories.length === 0 ? (
        <p className="mt-6 text-muted">{emptyMessage ?? "No results found."}</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-8 xl:grid-cols-5">
          {stories.map((story, index) => (
            <Fragment key={story.id}>
              <StoryCard story={story} />
              {inFeedSlot && index === inFeedAfter - 1 && (
                <AdSlot
                  slot={inFeedSlot}
                  layoutKey={inFeedLayoutKey}
                  format="fluid"
                  minHeight="320px"
                  className="col-span-2 sm:col-span-1"
                />
              )}
            </Fragment>
          ))}
        </div>
      )}
      {hasMore && (
        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={loadMore}
            disabled={isPending}
            className="bg-title px-6 py-2 text-sm font-bold uppercase tracking-wide text-white disabled:opacity-50"
          >
            {isPending ? "Loading..." : "View More"}
          </button>
          {error && (
            <p role="status" className="text-center text-sm text-neutral-600">
              {error}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
