"use client";

import { useState } from "react";
import { youtubeVerticalThumbnails } from "@/lib/video-facade";

/**
 * Miniatura vertical con respaldo: intenta `oar2.jpg` (720×1280) y cae a
 * `hqdefault.jpg` si el vídeo no la tiene (SPEC 32).
 */
export function VerticalVideoThumb({
  youtubeId,
  alt = "",
  className,
}: {
  youtubeId: string;
  alt?: string;
  className?: string;
}) {
  const thumbnails = youtubeVerticalThumbnails(youtubeId);
  const [index, setIndex] = useState(0);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={thumbnails[index]}
      alt={alt}
      width={720}
      height={1280}
      loading="lazy"
      decoding="async"
      onError={() =>
        setIndex((current) =>
          current + 1 < thumbnails.length ? current + 1 : current,
        )
      }
      className={className}
    />
  );
}
