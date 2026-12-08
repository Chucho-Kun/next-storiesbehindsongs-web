import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { getAllShortSlugs, getStoryBySlugs } from "@/db/queries";
import {
  buildShortBreadcrumbJsonLd,
  buildShortMetadata,
  buildShortVideoObjectJsonLd,
  isShortEligible,
} from "@/lib/short-seo";
import { jsonLdString, storyPath } from "@/lib/story-seo";
import { videoPath } from "@/lib/video-seo";
import { Breadcrumb } from "@/shared/ui/Breadcrumb";
import { LinkButton } from "@/shared/ui/LinkButton";
import { TrackedLinkButton } from "@/shared/ui/TrackedLinkButton";
import { VideoFacade } from "@/shared/ui/VideoFacade";

type Params = { band: string; song: string };

// Igual que `/videos/`: ninguna cifra viva, pero el short puede cambiar con el seed.
export const revalidate = 60;

const loadStory = cache(getStoryBySlugs);

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

export async function generateStaticParams(): Promise<Params[]> {
  return getAllShortSlugs();
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { band, song } = await params;
  const story = await loadStory(band, song);
  if (!story) notFound();
  if (!isShortEligible(story)) return {};

  return buildShortMetadata(story);
}

export default async function ShortPage({ params }: { params: Promise<Params> }) {
  const { band, song } = await params;
  const story = await loadStory(band, song);
  if (!story) notFound();

  // Un `short_id` legacy sin metadata no abre página: conserva el 308 a `/videos/`.
  if (!isShortEligible(story)) permanentRedirect(videoPath(story));

  const jsonLd = [buildShortBreadcrumbJsonLd(story), buildShortVideoObjectJsonLd(story)];

  return (
    <div className="bg-[#efefef] text-neutral-900">
      {jsonLd.map((data) => (
        <script
          key={data["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(data) }}
        />
      ))}
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-4 sm:px-8">
        <VideoFacade
          youtubeId={story.shortId}
          title={story.shortTitle}
          location="short_page"
          orientation="portrait"
        />
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: story.band.name, href: `/bands/${story.band.slug}/`, noTranslate: true },
            { label: `${story.title} (Short)`, noTranslate: true },
          ]}
        />
        <header className="text-center">
          <h1
            translate="no"
            className="notranslate text-3xl font-bold text-article-accent sm:text-4xl"
          >
            {story.title}
          </h1>
          <h2 className="mt-1 text-lg text-neutral-800">
            <Link
              href={`/bands/${story.band.slug}/`}
              translate="no"
              className="notranslate hover:underline"
            >
              {story.band.name}
            </Link>
          </h2>
          <p translate="no" className="notranslate mt-5 text-xl font-semibold text-neutral-900">
            {story.shortTitle}
          </p>
          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-neutral-700">
            {story.shortDescription}
          </p>
          <p className="mt-3 text-sm text-neutral-500">
            <time dateTime={story.shortPublishedAt.toISOString()}>
              {shortDateFormatter.format(story.shortPublishedAt)}
            </time>
          </p>
        </header>
        <div className="flex flex-wrap items-center justify-center gap-3 pb-4">
          <TrackedLinkButton
            href={storyPath(story)}
            event="short_to_story"
            params={{
              youtube_id: story.shortId,
              band: story.band.slug,
              song: story.slug,
              location: "short_page",
            }}
          >
            Read the full story
          </TrackedLinkButton>
          <LinkButton href={videoPath(story)}>Watch the full video</LinkButton>
        </div>
      </div>
    </div>
  );
}
