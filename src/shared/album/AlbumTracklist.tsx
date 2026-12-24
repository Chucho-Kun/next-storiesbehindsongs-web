"use client";

import { trackEvent } from "@/lib/analytics";
import { formatDuration, type AlbumPlaylistItem } from "@/lib/album-playlists";
import { playlistTrackPlayParams } from "@/lib/video-facade";
import { useAlbumPlayer } from "./AlbumPlayerProvider";

export function AlbumTracklist({
  playlistId,
  items,
}: {
  playlistId: string;
  items: AlbumPlaylistItem[];
}) {
  const player = useAlbumPlayer();

  return (
    <section
      className="mt-6 rounded-lg bg-white p-4 sm:p-6"
      aria-labelledby="album-tracklist-heading"
    >
      <h2
        id="album-tracklist-heading"
        className="text-xl font-bold text-neutral-900"
      >
        Tracklist
      </h2>
      <ol className="mt-3 divide-y divide-neutral-200">
        {items.map((item, index) => {
          const active = player?.activeVideoId === item.videoId;
          const watchUrl = `https://www.youtube.com/watch?v=${item.videoId}&list=${playlistId}`;
          return (
            <li key={`${item.videoId}-${index}`} className={active ? "bg-red-50" : undefined}>
              <a
                href={watchUrl}
                aria-label={`Play track ${index + 1}: ${item.title}`}
                aria-current={active ? "true" : undefined}
                onClick={(event) => {
                  if (
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey ||
                    event.button !== 0 ||
                    !player
                  ) {
                    return;
                  }
                  event.preventDefault();
                  if (player.activeVideoId === item.videoId) return;
                  trackEvent(
                    "video_play",
                    playlistTrackPlayParams(playlistId, item.videoId, "album_video"),
                  );
                  player.playTrack(item.videoId);
                }}
                className={`flex w-full items-center gap-3 py-4 text-left transition hover:text-title focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-title ${
                  active ? "font-semibold text-title" : "text-neutral-800"
                }`}
              >
                <span className="w-6 shrink-0 text-sm tabular-nums text-neutral-500">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 break-words">{item.title}</span>
                <span className="shrink-0 text-sm tabular-nums text-neutral-500">
                  {formatDuration(item.durationSeconds)}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
