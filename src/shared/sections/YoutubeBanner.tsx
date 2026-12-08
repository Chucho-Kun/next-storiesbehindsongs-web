"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics";
import { getActiveLanguage } from "@/lib/google-translate";
import { CHANNEL_URLS, channelUrlFor } from "@/lib/youtube-channel";

type BannerLanguage = keyof typeof CHANNEL_URLS;

/**
 * Cada idioma tiene una versión de escritorio (carátula ancha) y otra de móvil.
 * El navegador elige la de móvil/escritorio con `media`; el idioma se resuelve
 * en el cliente porque el traductor no está reflejado en la URL.
 */
const BANNERS = {
  en: {
    desktop: "/brand/youtube-banner-desktop-en.webp",
    mobile: "/brand/youtube-banner-mobile-en.webp",
    alt: "Stories Behind The Songs on YouTube",
    linkLabel: "Visit the Stories Behind The Songs YouTube channel",
  },
  es: {
    desktop: "/brand/youtube-banner-desktop-es.webp",
    mobile: "/brand/youtube-banner-mobile-es.webp",
    alt: "Stories Behind The Songs en YouTube",
    linkLabel: "Visita el canal de YouTube Stories Behind The Songs",
  },
} as const;

function bannerLanguageFor(language: string): BannerLanguage {
  return language === "es" ? "es" : "en";
}

export function YoutubeBanner({ priority = true }: { priority?: boolean }) {
  // El HTML servido apunta al canal y a las imágenes en inglés para no romper la hidratación.
  const linkRef = useRef<HTMLAnchorElement>(null);
  const sourceRef = useRef<HTMLSourceElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  /** Cambia href, banner y textos alternativos tras hidratar, sin estado React. */
  function applyLanguage(language: BannerLanguage) {
    const banner = BANNERS[language];
    if (linkRef.current) {
      linkRef.current.href = channelUrlFor(language);
      linkRef.current.setAttribute("aria-label", banner.linkLabel);
    }
    if (sourceRef.current) sourceRef.current.srcset = banner.desktop;
    if (imageRef.current) {
      imageRef.current.src = banner.mobile;
      imageRef.current.alt = banner.alt;
    }
  }

  useEffect(() => {
    applyLanguage(bannerLanguageFor(getActiveLanguage()));
  }, []);

  function handleClick() {
    // El idioma puede cambiar después de cargar la página: se resuelve otra vez.
    const language = bannerLanguageFor(getActiveLanguage());
    applyLanguage(language);
    trackEvent("youtube_banner_click", {
      link_url: channelUrlFor(language),
      location: "youtube_banner",
      language,
    });
  }

  return (
    <a
      ref={linkRef}
      href={CHANNEL_URLS.en}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={BANNERS.en.linkLabel}
      className="mx-auto block w-full max-w-[1333px]"
      onClick={handleClick}
    >
      <picture>
        <source ref={sourceRef} media="(min-width: 768px)" srcSet={BANNERS.en.desktop} />
        <img
          ref={imageRef}
          src={BANNERS.en.mobile}
          alt={BANNERS.en.alt}
          width={478}
          height={251}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className="aspect-[478/251] w-full object-cover md:aspect-[1370/351]"
        />
      </picture>
    </a>
  );
}
