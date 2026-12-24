import Image from "next/image";
import Link from "next/link";
import type { AlbumDetail as AlbumDetailData, StoryCard as StoryCardData } from "@/db/queries";
import type { AlbumPlaylist } from "@/lib/album-playlists";
import { parseYouTubeSource } from "@/lib/youtube";
import { AdSlot } from "@/shared/analytics/AdSlot";
import { AlbumPlayerProvider } from "@/shared/album/AlbumPlayerProvider";
import { AlbumTracklist } from "@/shared/album/AlbumTracklist";
import { AlbumCover } from "@/shared/ui/AlbumCover";
import { AlbumViews } from "@/shared/ui/AlbumViews";
import { Breadcrumb } from "@/shared/ui/Breadcrumb";
import { StoryCard } from "@/shared/ui/StoryCard";
import { VideoFacade } from "@/shared/ui/VideoFacade";
import { YoutubeBanner } from "@/shared/sections/YoutubeBanner";

export function AlbumDetail({
  album,
  relatedStories = [],
  relatedTitle,
  adSlot,
  playlist = null,
}: {
  album: AlbumDetailData;
  relatedStories?: StoryCardData[];
  relatedTitle?: string;
  adSlot?: string;
  playlist?: AlbumPlaylist | null;
}) {
  const year = album.releaseDate.slice(0, 4);
  const youtubeSource = parseYouTubeSource(album.url);
  const showTracklist =
    youtubeSource?.kind === "playlist" &&
    playlist !== null &&
    playlist.playlistId === youtubeSource.id &&
    playlist.items.length > 0;
  const bandHref = `/bands/${album.band.slug}/`;
  const paragraphs = album.context
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);

  const content = (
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
              <p className="mt-1 flex items-center gap-1 text-neutral-600">
                <AlbumViews albumId={album.id} initialViews={album.views} />
                <Image
                  src="/brand/eye.svg"
                  alt="views"
                  width={14}
                  height={14}
                  className="h-3.5 w-3.5"
                />
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-lg">
          <p className="bg-black py-2 text-center font-bold text-white">Full Album</p>
          {youtubeSource ? (
            youtubeSource.kind === "playlist" ? (
              <VideoFacade
                playlistId={youtubeSource.id}
                thumbnailVideoId={album.youtubeThumbnailId}
                title={`${album.name} by ${album.band.name}`}
                location="album_video"
              />
            ) : (
              <VideoFacade
                youtubeId={youtubeSource.id}
                title={`${album.name} by ${album.band.name}`}
                location="album_video"
              />
            )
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

        {adSlot ? <AdSlot slot={adSlot} minHeight="250px" className="my-8" /> : null}

        {showTracklist && playlist ? (
          <>
            <AlbumTracklist playlistId={playlist.playlistId} items={playlist.items} />
            {adSlot ? <AdSlot slot={adSlot} minHeight="250px" className="my-8" /> : null}
          </>
        ) : null}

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
      </div>
    </main>
  );

  return showTracklist ? (
    <AlbumPlayerProvider initialVideoId={playlist?.items[0]?.videoId ?? null}>
      {content}
    </AlbumPlayerProvider>
  ) : (
    content
  );
}
