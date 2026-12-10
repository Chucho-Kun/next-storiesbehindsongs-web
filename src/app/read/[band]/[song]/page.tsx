import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getAllStorySlugs, getAlbumByBandSlugAndName, getStoryBySlugs } from "@/db/queries";
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildMusicRecordingJsonLd,
  buildStoryMetadata,
  jsonLdString,
} from "@/lib/story-seo";
import { AdSlot } from "@/shared/analytics/AdSlot";
import { PopularStoriesSidebar } from "@/shared/sections/PopularStoriesSidebar";
import { PushAlertsCard } from "@/shared/pwa/PushAlertsCard";
import { RelatedSongs } from "@/shared/sections/RelatedSongs";
import { StoryBody } from "@/shared/sections/StoryBody";
import { StoryContextLinks } from "@/shared/sections/StoryContextLinks";
import { StoryFacts } from "@/shared/sections/StoryFacts";
import { StoryFaq } from "@/shared/sections/StoryFaq";
import { StoryHero, albumTitle } from "@/shared/sections/StoryHero";
import { StoryLyrics } from "@/shared/sections/StoryLyrics";
import { StoryQuickAnswer } from "@/shared/sections/StoryQuickAnswer";
import { YoutubeChannelPromo } from "@/shared/sections/YoutubeChannelPromo";

type Params = { band: string; song: string };

// Sidebar y Related Songs muestran `views`; el hero se autocorrige en cliente.
export const revalidate = 60;

const loadStory = cache(getStoryBySlugs);

export async function generateStaticParams(): Promise<Params[]> {
  return getAllStorySlugs();
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { band, song } = await params;
  const story = await loadStory(band, song);
  if (!story) notFound();

  return buildStoryMetadata(story);
}

export default async function StoryPage({ params }: { params: Promise<Params> }) {
  const { band, song } = await params;
  const story = await loadStory(band, song);
  if (!story) notFound();

  const album = await getAlbumByBandSlugAndName(story.band.slug, albumTitle(story.album));
  const albumHref = album ? `/albums/${story.band.slug}/${album.slug}/` : null;

  const recordingJsonLd = buildMusicRecordingJsonLd(story);
  const jsonLd = [
    buildBreadcrumbJsonLd(story),
    buildBlogPostingJsonLd(story),
    buildFaqJsonLd(story),
    ...(recordingJsonLd ? [recordingJsonLd] : []),
  ];

  return (
    <main className="bg-[#efefef] text-neutral-900">
      {jsonLd.map((data) => (
        <script
          key={data["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(data) }}
        />
      ))}
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="flex flex-col gap-6 md:col-span-2">
            <StoryHero
              story={story}
              albumHref={albumHref}
              albumCoverUrl={album?.coverUrl ?? null}
              albumSlug={album?.slug ?? null}
            />
            <StoryQuickAnswer story={story} />
            <YoutubeChannelPromo />
            <StoryBody
              html={story.bodyHtml}
              adSlot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE}
            />
            <PushAlertsCard />
            <StoryContextLinks story={story} />
            <StoryFacts factSheet={story.factSheet} />
            <StoryLyrics lyrics={story.lyrics} />
            <RelatedSongs story={story} />
            <StoryFaq story={story} />
            <AdSlot
              slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_MULTIPLEX}
              format="autorelaxed"
              minHeight="360px"
              className="my-2"
            />
          </div>
          <div>
            <PopularStoriesSidebar
              excludeId={story.id}
              adSlot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
