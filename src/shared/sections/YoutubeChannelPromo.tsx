"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics";
import { getActiveLanguage } from "@/lib/google-translate";

const CHANNEL_URLS = {
  es: "https://www.youtube.com/@WhatAShowMexico",
  en: "https://www.youtube.com/@StoriesBehindTheSongs",
} as const;

/** Español → canal en español; cualquier otro idioma → canal en inglés. */
function channelUrlFor(language: string): string {
  return language === "es" ? CHANNEL_URLS.es : CHANNEL_URLS.en;
}

export function YoutubeChannelPromo() {
  // El HTML servido apunta al canal en inglés para no romper la hidratación.
  const linkRef = useRef<HTMLAnchorElement>(null);
  const urlRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const url = channelUrlFor(getActiveLanguage());
    if (linkRef.current) linkRef.current.href = url;
    if (urlRef.current) urlRef.current.textContent = url;
  }, []);

  function handleClick() {
    // El idioma puede cambiar después de cargar la página: se resuelve otra vez.
    const url = channelUrlFor(getActiveLanguage());
    if (linkRef.current) linkRef.current.href = url;
    if (urlRef.current) urlRef.current.textContent = url;
    trackEvent("youtube_banner_click", {
      link_url: url,
      location: "story_channel_promo",
    });
  }

  return (
    <section>
      <h2 className="flex items-center gap-3 text-lg font-normal text-neutral-600">
        <span className="h-6 w-1 bg-neutral-400" aria-hidden="true" />
        Follow us on our YouTube / Dailymotion Channel:
      </h2>

      <a
        ref={linkRef}
        href={CHANNEL_URLS.en}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex items-center gap-4 rounded-lg border border-neutral-300 bg-[#f7f7f7] p-4 transition-colors hover:bg-neutral-100"
        onClick={handleClick}
      >
        <Image
          src="/brand/logo.svg"
          alt="Stories Behind The Songs logo"
          width={80}
          height={80}
          className="h-20 w-20 shrink-0 rounded-full"
        />
        <div className="h-16 w-px shrink-0 bg-neutral-300" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-bold text-neutral-900">All the Stories of the Bands</p>
          <p className="text-neutral-700">List of all bands appear on the channel</p>
          <p ref={urlRef} className="truncate text-sm text-neutral-600">
            {CHANNEL_URLS.en}
          </p>
        </div>
      </a>
    </section>
  );
}
