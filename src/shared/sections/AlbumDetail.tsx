import Link from "next/link";
import type { AlbumDetail as AlbumDetailData, StoryCard as StoryCardData } from "@/db/queries";
import { parseYouTubeId } from "@/lib/youtube";
import { AdSlot } from "@/shared/analytics/AdSlot";
import { AlbumCover } from "@/shared/ui/AlbumCover";
import { Breadcrumb } from "@/shared/ui/Breadcrumb";
import { StoryCard } from "@/shared/ui/StoryCard";
import { VideoFacade } from "@/shared/ui/VideoFacade";
import { YoutubeBanner } from "@/shared/sections/YoutubeBanner";

export function AlbumDetail({
  album,
  relatedStories = [],
  relatedTitle,
  adSlot,
}: {
  album: AlbumDetailData;
  relatedStories?: StoryCardData[];
  relatedTitle?: string;
  adSlot?: string;
}) {
  const year = album.releaseDate.slice(0, 4);
  const youtubeId = parseYouTubeId(album.url);
  const bandHref = `/bands/${album.band.slug}/`;
  const paragraphs = album.context
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);

  return (
    <main className="bg-[#efefef] text-neutral-900">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: album.band.name, href: bandHref, noTranslate: true },
            { label: album.name, noTranslate: true },
          ]}
        />

        <div className="mt-4 rounded-lg bg-white p-4 sm:p-6">
          <div className="grid gap-6 sm:grid-cols-[minmax(0,280px)_1fr]">
            <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-neutral-900">
              <AlbumCover
                src={album.coverUrl}
                name={album.name}
                sizes="(min-width: 640px) 280px, 100vw"
              />
            </div>

            <div>
              <Link
                href={bandHref}
                translate="no"
                className="notranslate text-lg text-neutral-700 hover:underline"
              >
                {album.band.name}
              </Link>
              <h1
                translate="no"
                className="notranslate mt-1 text-3xl font-bold text-neutral-900"
              >
                {album.name}
              </h1>
              <p className="mt-2 text-neutral-600">{year}</p>

              {youtubeId && (
                <a
                  href={`https://www.youtube.com/watch?v=${youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block text-sm text-neutral-500 hover:underline"
                >
                  Watch on YouTube
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-lg">
          <p className="bg-black py-2 text-center font-bold text-white">Full Album</p>
          {youtubeId ? (
            <VideoFacade
              youtubeId={youtubeId}
              title={`${album.name} by ${album.band.name}`}
              location="album_video"
            />
          ) : (
            <p className="bg-neutral-800 px-4 py-10 text-center text-neutral-200">
              This album video is not available yet.
            </p>
          )}
        </div>

        <YoutubeBanner priority={false} />

        {paragraphs.length > 0 && (
          <section className="mt-6 rounded-lg bg-white p-4 sm:p-6">
            <h2 className="text-xl font-bold text-neutral-900">About the album</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-neutral-800">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </section>
        )}

        {relatedStories.length > 0 && (
          <section className="mt-6 rounded-lg bg-white p-4 sm:p-6">
            <h2 className="text-xl font-bold text-neutral-900">
              {relatedTitle ?? "Stories from this album"}
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-3">
              {relatedStories.map((story) => (
                <StoryCard key={story.id} story={story} />
              ))}
            </div>
          </section>
        )}

        {album.sources && album.sources.length > 0 && (
          <section className="mt-6 rounded-lg bg-white p-4 sm:p-6">
            <h2 className="text-xl font-bold text-neutral-900">Sources</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {album.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-title underline underline-offset-2 hover:brightness-110"
                  >
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {adSlot ? <AdSlot slot={adSlot} minHeight="250px" className="my-8" /> : null}
      </div>
    </main>
  );
}
