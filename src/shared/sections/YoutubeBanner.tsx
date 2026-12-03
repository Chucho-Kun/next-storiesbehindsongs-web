"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics";
import { getActiveLanguage } from "@/lib/google-translate";
import { CHANNEL_URLS, channelUrlFor } from "@/lib/youtube-channel";

export function YoutubeBanner({ priority = true }: { priority?: boolean }) {
  // El HTML servido apunta al canal en inglés para no romper la hidratación.
  const linkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (linkRef.current) linkRef.current.href = channelUrlFor(getActiveLanguage());
  }, []);

  function handleClick() {
    // El idioma puede cambiar después de cargar la página: se resuelve otra vez.
    const url = channelUrlFor(getActiveLanguage());
    if (linkRef.current) linkRef.current.href = url;
    trackEvent("youtube_banner_click", {
      link_url: url,
      location: "youtube_banner",
    });
  }

  return (
    <a
      ref={linkRef}
      href={CHANNEL_URLS.en}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Visit the Stories Behind The Songs YouTube channel"
      className="mx-auto block w-full max-w-[1333px]"
      onClick={handleClick}
    >
      <Image
        src="/brand/youtube-banner.webp"
        alt="Stories Behind The Songs on YouTube"
        width={1333}
        height={368}
        sizes="(max-width: 1333px) 100vw, 1333px"
        priority={priority}
        className="h-auto w-full"
      />
    </a>
  );
}
