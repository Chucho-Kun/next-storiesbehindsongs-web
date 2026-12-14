import { Fragment } from "react";
import Link from "next/link";
import { beatlesVideoAnchor } from "@/lib/top-beatles-seo";
import type { BeatlesVideoWithStory } from "@/lib/top-beatles-songs";
import { AdSlot } from "@/shared/analytics/AdSlot";
import { LinkButton } from "@/shared/ui/LinkButton";
import { TrackedLinkButton } from "@/shared/ui/TrackedLinkButton";
import { VideoFacade } from "@/shared/ui/VideoFacade";

const BAND_PATH = "/bands/the-beatles/";

export function TopBeatlesSongsPage({
  videos,
  homeSlot,
  inFeedSlot,
  inFeedLayoutKey,
  multiplexSlot,
}: {
  videos: readonly BeatlesVideoWithStory[];
  homeSlot?: string;
  inFeedSlot?: string;
  inFeedLayoutKey?: string;
  multiplexSlot?: string;
}) {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-12 pt-6 sm:px-8 lg:px-10">
      <Link href={BAND_PATH} className="text-sm font-semibold text-title hover:underline">
        ← All The Beatles songs
      </Link>
      <h1 className="mt-3 font-heading text-3xl font-bold text-title sm:text-4xl">
        TOP The Beatles Songs
      </h1>
      <p className="mt-3 max-w-3xl leading-relaxed text-neutral-700">
        Every vertical video from our The Beatles playlist, in playlist order. The song name
        comes from each video description, and when a song has a full article on the site you
        can open the story from its card.
      </p>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 xl:grid-cols-6">
        {videos.map((video, index) => (
          <Fragment key={video.youtubeId}>
            <article
              id={beatlesVideoAnchor(video.youtubeId).slice(1)}
              className="scroll-mt-24 rounded-lg bg-white p-2.5 sm:p-3"
            >
              <VideoFacade
                youtubeId={video.youtubeId}
                title={video.song}
                location="top_beatles_songs"
                orientation="portrait"
              />
              <h2
                translate="no"
                className="notranslate mt-3 font-heading text-base font-bold leading-snug text-title"
              >
                {video.song}
              </h2>
              {video.story && (
                <div className="mt-3 flex flex-col items-start gap-2">
                  <TrackedLinkButton
                    href={`/read/the-beatles/${video.story}/`}
                    event="short_to_story"
                    params={{
                      youtube_id: video.youtubeId,
                      band: "the-beatles",
                      song: video.story,
                      location: "top_beatles_songs",
                    }}
                  >
                    Read the story
                  </TrackedLinkButton>
                  <LinkButton href={`/videos/the-beatles/${video.story}/`}>
                    Full Song
                  </LinkButton>
                </div>
              )}
            </article>

            {homeSlot && index === 5 && (
              <AdSlot
                slot={homeSlot}
                minHeight="250px"
                className="col-span-full my-2"
              />
            )}
            {inFeedSlot && index === 17 && (
              <AdSlot
                slot={inFeedSlot}
                format="fluid"
                layoutKey={inFeedLayoutKey}
                minHeight="320px"
                className="col-span-2 my-2 sm:col-span-1"
              />
            )}
          </Fragment>
        ))}
      </div>

      {multiplexSlot && (
        <AdSlot
          slot={multiplexSlot}
          format="autorelaxed"
          minHeight="360px"
          className="mt-8"
        />
      )}

      <p className="mt-8 text-center text-sm text-neutral-600">
        More about{" "}
        <Link href={BAND_PATH} className="font-semibold text-title hover:underline">
          The Beatles
        </Link>
        .
      </p>
    </div>
  );
}
