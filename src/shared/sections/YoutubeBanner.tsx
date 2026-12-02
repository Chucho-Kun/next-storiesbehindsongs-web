"use client";

import Image from "next/image";
import { trackEvent } from "@/lib/analytics";

const CHANNEL_URL = "https://www.youtube.com/@StoriesBehindTheSongs";

export function YoutubeBanner() {
  return (
    <a
      href={CHANNEL_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Visit the Stories Behind The Songs YouTube channel"
      className="mx-auto block w-full max-w-[1333px]"
      onClick={() =>
        trackEvent("youtube_banner_click", {
          link_url: CHANNEL_URL,
          location: "youtube_banner",
        })
      }
    >
      <Image
        src="/brand/youtube-banner.webp"
        alt="Stories Behind The Songs on YouTube"
        width={1333}
        height={368}
        sizes="(max-width: 1333px) 100vw, 1333px"
        priority
        className="h-auto w-full"
      />
    </a>
  );
}
