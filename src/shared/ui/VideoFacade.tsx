"use client";

import { useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { useAlbumPlayer } from "@/shared/album/AlbumPlayerProvider";
import {
  playlistPlayParams,
  videoPlayParams,
  youtubeEmbedUrl,
  youtubePlaylistEmbedUrl,
  youtubePlaylistUrl,
  youtubeThumbnails,
  youtubeVerticalThumbnails,
  youtubeWatchUrl,
  type VideoLocation,
} from "@/lib/video-facade";

export type VideoOrientation = "landscape" | "portrait";

const FRAME_CLASSES: Record<VideoOrientation, string> = {
  landscape: "relative aspect-video w-full bg-black",
  portrait: "relative mx-auto aspect-[9/16] w-full max-w-[420px] bg-black",
};

export type VideoFacadeProps = {
  title: string;
  location: VideoLocation;
  orientation?: VideoOrientation;
} & (
  | { youtubeId: string; playlistId?: undefined; thumbnailVideoId?: undefined }
  | { playlistId: string; youtubeId?: undefined; thumbnailVideoId?: string | null }
);

/**
 * Fachada de YouTube: el HTML inicial solo lleva la miniatura y un enlace real
 * al video o playlist. El iframe entra al hacer clic, así que ni el reproductor
 * ni sus peticiones forman parte de la carga crítica (SPEC 22).
 */
export function VideoFacade(props: VideoFacadeProps) {
  const { title, location, orientation = "landscape" } = props;
  const playlistId = props.playlistId ?? null;
  const videoId = props.youtubeId ?? null;
  const albumPlayer = useAlbumPlayer();
  const [localPlaying, setLocalPlaying] = useState(false);
  const [thumbnailIndex, setThumbnailIndex] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const isPlaylist = playlistId !== null;
  const controlledByAlbum = isPlaylist && albumPlayer !== null;
  const playing = controlledByAlbum ? albumPlayer.playing : localPlaying;
  const selectedVideoId = controlledByAlbum ? albumPlayer.selectedVideoId : null;
  const thumbnailVideoId = isPlaylist ? (props.thumbnailVideoId ?? null) : videoId;
  const thumbnails =
    isPlaylist
      ? thumbnailVideoId
        ? youtubeThumbnails(thumbnailVideoId)
        : []
      : orientation === "portrait"
        ? youtubeVerticalThumbnails(videoId!)
        : youtubeThumbnails(videoId!);
  const thumbnail = thumbnails[thumbnailIndex];
  const frameClass = FRAME_CLASSES[orientation];
  const watchUrl = isPlaylist
    ? youtubePlaylistUrl(playlistId)
    : youtubeWatchUrl(videoId!);

  function startPlayback() {
    if (isPlaylist) {
      trackEvent("video_play", playlistPlayParams(playlistId, location));
    } else if (videoId) {
      trackEvent("video_play", videoPlayParams(videoId, location));
    }
    if (controlledByAlbum) {
      albumPlayer.startPlaylist();
    } else {
      setLocalPlaying(true);
    }
  }

  if (playing) {
    return (
      <div className={frameClass}>
        <iframe
          ref={iframeRef}
          key={isPlaylist ? selectedVideoId ?? "playlist" : videoId}
          src={
            isPlaylist
              ? youtubePlaylistEmbedUrl(
                  playlistId,
                  selectedVideoId,
                  window.location.origin,
                )
              : youtubeEmbedUrl(videoId!)
          }
          title={title}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          onLoad={() => iframeRef.current?.focus()}
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    );
  }

  return (
    <div className={frameClass}>
      <a
        href={watchUrl}
        aria-label={`Play ${isPlaylist ? "playlist" : "video"}: ${title}`}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
            return;
          }
          event.preventDefault();
          startPlayback();
        }}
        onKeyDown={(event) => {
          if (event.key !== " " && event.key !== "Spacebar") return;
          event.preventDefault();
          startPlayback();
        }}
        className="group absolute inset-0 block"
      >
        {thumbnail && (
          // Miniatura de terceros: no pasa por el optimizador de Next y no
          // necesita remotePatterns; el IFrame solo entra al hacer clic.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnail}
            alt=""
            width={orientation === "portrait" ? 720 : 1280}
            height={orientation === "portrait" ? 1280 : 720}
            loading="lazy"
            decoding="async"
            onError={() =>
              setThumbnailIndex((current) =>
                current + 1 < thumbnails.length ? current + 1 : current,
              )
            }
            className="h-full w-full object-cover"
          />
        )}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 transition group-hover:bg-red-700"
        >
          <svg viewBox="0 0 24 24" className="ml-1 h-8 w-8 fill-white">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      </a>
    </div>
  );
}
