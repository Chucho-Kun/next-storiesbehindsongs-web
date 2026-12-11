import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getAllStorySlugs, getStoryBySlugs } from "@/db/queries";
import { shortPath, isShortEligible } from "@/lib/short-seo";
import { jsonLdString, storyPath } from "@/lib/story-seo";
import {
  buildVideoBreadcrumbJsonLd,
  buildVideoMetadata,
  buildVideoObjectJsonLd,
} from "@/lib/video-seo";
import { VideoHero } from "@/shared/sections/VideoHero";
import { AdSlot } from "@/shared/analytics/AdSlot";
import { Breadcrumb } from "@/shared/ui/Breadcrumb";
import { LinkButton } from "@/shared/ui/LinkButton";
import { VideoFacade } from "@/shared/ui/VideoFacade";

type Params = { band: string; song: string };

// VideoHero muestra `views`, que ahora cambia con cada visita a `/read/`.
export const revalidate = 60;

const loadStory = cache(getStoryBySlugs);

export async function generateStaticParams(): Promise<Params[]> {
  return getAllStorySlugs();
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { band, song } = await params;
  const story = await loadStory(band, song);
  if (!story) notFound();

  return buildVideoMetadata(story);
}

export default async function VideoPage({ params }: { params: Promise<Params> }) {
  const { band, song } = await params;
  const story = await loadStory(band, song);
  if (!story) notFound();

  const jsonLd = [buildVideoBreadcrumbJsonLd(story), buildVideoObjectJsonLd(story)];

  return (
    <div className="bg-[#efefef] text-neutral-900">
      {jsonLd.map((data) => (
        <script
          key={data["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(data) }}
        />
      ))}
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-4 sm:px-8">
        <VideoFacade
          youtubeId={story.youtubeId}
          title={`${story.title} by ${story.band.name}`}
          location="video_page"
        />
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: story.band.name, href: `/bands/${story.band.slug}/`, noTranslate: true },
            { label: story.title, noTranslate: true },
          ]}
        />
        <VideoHero story={story} />
        <div className="flex flex-col items-center gap-3 pb-4">
          <LinkButton href={storyPath(story)}>Read Full Article</LinkButton>
          {isShortEligible(story) && (
            <Link
              href={shortPath(story)}
              className="text-sm font-semibold text-neutral-700 underline hover:text-neutral-900"
            >
              Watch the short
            </Link>
          )}
        </div>
        <AdSlot
          slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME}
          minHeight="250px"
          className="my-4"
        />
      </div>
    </div>
  );
}
