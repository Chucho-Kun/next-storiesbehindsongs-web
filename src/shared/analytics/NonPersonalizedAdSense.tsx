"use client";

import { useEffect } from "react";

type AdSenseWindow = Window & {
  adsbygoogle?: unknown[] & { requestNonPersonalizedAds?: number };
};

/**
 * Carga AdSense en modo no personalizado. El flag se fija antes de inyectar
 * el script, así que ninguna solicitud de anuncio sale personalizada.
 * Se usa solo cuando `NEXT_PUBLIC_ADSENSE_NPA=true`.
 */
export function NonPersonalizedAdSense({ client }: { client: string }) {
  useEffect(() => {
    const adWindow = window as AdSenseWindow;
    adWindow.adsbygoogle = adWindow.adsbygoogle || [];
    adWindow.adsbygoogle.requestNonPersonalizedAds = 1;

    if (document.getElementById("adsbygoogle-init")) return;

    const script = document.createElement("script");
    script.id = "adsbygoogle-init";
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
    document.head.appendChild(script);
  }, [client]);

  return null;
}
