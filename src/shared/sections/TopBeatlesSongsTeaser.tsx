import Link from "next/link";
import {
  BEATLES_TOP_SONGS_PATH,
  beatlesVideoAnchor,
} from "@/lib/top-beatles-seo";
import type { BeatlesPlaylistVideo } from "@/lib/top-beatles-songs";
import { LinkButton } from "@/shared/ui/LinkButton";
import { VerticalVideoThumb } from "@/shared/ui/VerticalVideoThumb";

const TEASER_SIZE = 5;

/** Sección compacta de la playlist de The Beatles en `/bands/the-beatles/`. */
export function TopBeatlesSongsTeaser({
  videos,
}: {
  videos: readonly BeatlesPlaylistVideo[];
}) {
  const teaser = videos.slice(0, TEASER_SIZE);
  if (teaser.length === 0) return null;

  return (
    <section
      aria-labelledby="top-beatles-songs"
      className="mx-auto max-w-[1440px] px-6 py-10 sm:px-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="top-beatles-songs" className="text-2xl font-bold text-neutral-900">
            TOP The Beatles Songs
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            The first five vertical videos from our The Beatles playlist.
          </p>
        </div>
        <LinkButton href={BEATLES_TOP_SONGS_PATH}>
          See all {videos.length} songs →
        </LinkButton>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
        {teaser.map((video) => (
          <li key={video.youtubeId}>
            <Link
              href={`${BEATLES_TOP_SONGS_PATH}${beatlesVideoAnchor(video.youtubeId)}`}
              aria-label={`Open ${video.song} in TOP The Beatles Songs`}
              className="group block"
            >
              <span className="relative block aspect-[9/16] overflow-hidden rounded-lg bg-black">
                <VerticalVideoThumb
                  youtubeId={video.youtubeId}
                  className="h-full w-full object-cover"
                />
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 transition group-hover:bg-red-700"
                >
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-white">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              </span>
              <span
                translate="no"
                className="notranslate mt-2 block text-center text-sm font-bold text-neutral-900 group-hover:underline"
              >
                {video.song}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
