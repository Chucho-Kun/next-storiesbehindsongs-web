"use client";

import { useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import {
  videoPlayParams,
  youtubeEmbedUrl,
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

/**
 * Fachada de YouTube: el HTML inicial solo lleva la miniatura y un enlace real
 * al video. El iframe entra al hacer clic, así que ni el reproductor ni sus
 * peticiones forman parte de la carga crítica (SPEC 22).
 */
export function VideoFacade({
  youtubeId,
  title,
  location,
  orientation = "landscape",
}: {
  youtubeId: string;
  title: string;
  location: VideoLocation;
  orientation?: VideoOrientation;
}) {
  const [playing, setPlaying] = useState(false);
  const [thumbnailIndex, setThumbnailIndex] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const thumbnails =
    orientation === "portrait"
      ? youtubeVerticalThumbnails(youtubeId)
      : youtubeThumbnails(youtubeId);
  const thumbnail = thumbnails[thumbnailIndex];
  const frameClass = FRAME_CLASSES[orientation];

  function startPlayback() {
    trackEvent("video_play", videoPlayParams(youtubeId, location));
    setPlaying(true);
  }

  if (playing) {
    return (
      <div className={frameClass}>
        <iframe
          ref={iframeRef}
          src={youtubeEmbedUrl(youtubeId)}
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
        href={youtubeWatchUrl(youtubeId)}
        aria-label={`Play video: ${title}`}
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
