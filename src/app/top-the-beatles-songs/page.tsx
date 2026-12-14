import type { Metadata } from "next";
import { cache } from "react";
import { getStoryTitlesByBand } from "@/db/queries";
import {
  buildBeatlesTopSongsJsonLd,
  buildBeatlesTopSongsMetadata,
} from "@/lib/top-beatles-seo";
import {
  loadBeatlesOverrides,
  loadBeatlesPlaylist,
  matchStorySlug,
  unknownStoryOverrides,
  type BeatlesVideoWithStory,
} from "@/lib/top-beatles-songs";
import { jsonLdString } from "@/lib/story-seo";
import { TopBeatlesSongsPage } from "@/shared/sections/TopBeatlesSongsPage";
import { Breadcrumb } from "@/shared/ui/Breadcrumb";

export const revalidate = 60;

const loadPlaylist = cache(loadBeatlesPlaylist);
const loadOverrides = cache(loadBeatlesOverrides);
const loadBeatlesStories = cache(() => getStoryTitlesByBand("the-beatles"));

async function loadResolvedVideos(): Promise<BeatlesVideoWithStory[]> {
  const [playlist, overrides, stories] = await Promise.all([
    loadPlaylist(),
    loadOverrides(),
    loadBeatlesStories(),
  ]);

  const missing = unknownStoryOverrides(overrides, stories);
  if (missing.length > 0) {
    throw new Error(
      `content/top-beatles-songs.overrides.json: unknown stories: ${missing.join(", ")}`,
    );
  }

  return playlist.videos.map((video) => {
    const story = matchStorySlug(
      video.song,
      stories,
      overrides[video.youtubeId]?.story,
    );
    return story ? { ...video, story } : video;
  });
}

export async function generateMetadata(): Promise<Metadata> {
  return buildBeatlesTopSongsMetadata(await loadPlaylist());
}

export default async function BeatlesTopSongsRoute() {
  const videos = await loadResolvedVideos();
  const jsonLd = buildBeatlesTopSongsJsonLd(videos);

  return (
    <main className="min-h-screen bg-[#efefef] text-neutral-900">
      {jsonLd.map((entry) => (
        <script
          key={entry["@type"] as string}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(entry) }}
        />
      ))}
      <div className="mx-auto max-w-[1440px] px-4 pt-6 sm:px-8 lg:px-10">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Bands", href: "/bands/" },
            { label: "The Beatles", href: "/bands/the-beatles/", noTranslate: true },
            { label: "TOP The Beatles Songs" },
          ]}
        />
      </div>
      <TopBeatlesSongsPage
        videos={videos}
        homeSlot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME}
        inFeedSlot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_FEED}
        inFeedLayoutKey={process.env.NEXT_PUBLIC_ADSENSE_IN_FEED_LAYOUT_KEY}
        multiplexSlot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_MULTIPLEX}
      />
    </main>
  );
}
