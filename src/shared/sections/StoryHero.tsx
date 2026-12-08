import Image from "next/image";
import Link from "next/link";
import type { StoryDetail } from "@/db/queries";
import { AUTHOR, AUTHOR_PATH } from "@/lib/author";
import {
  albumName,
  albumYear,
  songNameFromTitle,
  type Favorite,
} from "@/lib/favorites";
import { videoPath } from "@/lib/video-seo";
import { shortPath, isShortEligible } from "@/lib/short-seo";
import { FavoriteButton } from "@/shared/favorites/FavoriteButton";
import { AlbumCover } from "@/shared/ui/AlbumCover";
import { LinkButton } from "@/shared/ui/LinkButton";
import { StoryViews } from "@/shared/ui/StoryViews";
import { TagPill } from "@/shared/ui/TagPill";
import { VideoFacade } from "@/shared/ui/VideoFacade";

const publishedFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

/** "Nevermind (1991)" → "Nevermind": el año no forma parte de la búsqueda. */
export function albumTitle(album: string): string {
  return album.replace(/\s*\(\d{4}\)\s*$/, "").trim();
}

export function StoryHero({
  story,
  albumHref,
  albumCoverUrl,
  albumSlug,
}: {
  story: StoryDetail;
  albumHref?: string | null;
  albumCoverUrl?: string | null;
  albumSlug?: string | null;
}) {
  const bandHref = `/bands/${story.band.slug}/`;
  const albumSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${story.band.name} ${albumTitle(story.album)} full album`,
  )}`;
  const favorite: Favorite = {
    bandSlug: story.band.slug,
    band: story.band.name,
    songSlug: story.slug,
    song: songNameFromTitle(story.title),
    album: albumName(story.album),
    year: albumYear(story.album),
    youtubeId: story.youtubeId,
    coverPath: story.coverPath,
    albumSlug: albumSlug ?? null,
  };

  return (
    <section className="space-y-4">
      <div className="rounded-lg bg-white p-4 sm:p-6">
        <nav aria-label="Breadcrumb" className="rounded-md bg-[#efefef] px-3 py-2 text-sm">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li>
              <Link href="/" className="text-neutral-700 hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="text-neutral-500">
              ›
            </li>
            <li>
              <Link
                href={bandHref}
                translate="no"
                className="notranslate text-neutral-700 hover:underline"
              >
                {story.band.name}
              </Link>
            </li>
            <li aria-hidden="true" className="text-neutral-500">
              ›
            </li>
            <li>
              <span
                aria-current="page"
                translate="no"
                className="notranslate font-semibold text-neutral-900"
              >
                {story.title}
              </span>
            </li>
          </ol>
        </nav>

        <h1
          translate="no"
          className="notranslate mt-5 text-center text-3xl font-bold text-article-accent sm:text-4xl"
        >
          {story.title}
        </h1>
        <p className="mt-1 text-center text-lg text-neutral-800">
          <Link href={bandHref} translate="no" className="notranslate hover:underline">
            {story.band.name}
          </Link>
        </p>
        {story.subtitle && (
          <p className="mt-4 text-center text-lg leading-relaxed text-neutral-800">
            {story.subtitle}
          </p>
        )}

        <p className="mt-2 text-center text-sm text-neutral-600">
          By{" "}
          <Link href={AUTHOR_PATH} className="font-semibold text-neutral-800 hover:underline">
            {AUTHOR.name}
          </Link>
        </p>

        <div className="mt-6 flex items-start gap-4">
          <div className="mt-2 h-[3px] flex-1 bg-article-accent" aria-hidden="true" />
          <div className="text-right text-sm text-neutral-500">
            <time dateTime={story.publishedAt.toISOString()}>
              {publishedFormatter.format(story.publishedAt)}
            </time>
            <span className="mt-1 flex items-center justify-end gap-1">
              <StoryViews storyId={story.id} initialViews={story.views} />
              <img src="/brand/eye.svg" alt="views" className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link href={bandHref} className="shrink-0 border-r-2 border-black pr-5 sm:pr-8">
            <Image
              src={story.band.logoPath}
              alt={`${story.band.name} logo`}
              width={120}
              height={60}
              translate="no"
              className="notranslate h-14 w-auto object-contain"
            />
          </Link>
          {albumCoverUrl && albumHref && (
            <Link
              href={albumHref}
              aria-label={`View ${albumTitle(story.album)} album page`}
              className="relative block h-[62px] w-[82px] shrink-0 overflow-hidden rounded-md bg-neutral-900"
            >
              <AlbumCover
                src={albumCoverUrl}
                name={albumTitle(story.album)}
                sizes="82px"
              />
            </Link>
          )}
          <div className="min-w-0">
            <p translate="no" className="notranslate italic text-neutral-700">
              {story.album}
            </p>
            {albumHref ? (
              <Link
                href={albumHref}
                className="text-sm italic text-neutral-500 hover:underline"
              >
                Listen Full Album
              </Link>
            ) : (
              <a
                href={albumSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm italic text-neutral-500 hover:underline"
              >
                Listen Full Album
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg">
        <p className="bg-black py-2 text-center font-bold text-white">Music Video</p>
        <VideoFacade
          youtubeId={story.youtubeId}
          title={`${story.title} by ${story.band.name}`}
          location="story_video"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <LinkButton href={videoPath(story)}>View Only Video</LinkButton>
        {isShortEligible(story) && <LinkButton href={shortPath(story)}>View Short</LinkButton>}
        <FavoriteButton favorite={favorite} />
      </div>

      {story.tags.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {story.tags.map((tag) => (
            <li key={tag.slug}>
              <TagPill tag={tag} variant="light" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
