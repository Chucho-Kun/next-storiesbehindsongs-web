import Script from "next/script";
import { ADSENSE_CLIENT, ADSENSE_NPA } from "@/lib/analytics";
import { NonPersonalizedAdSense } from "./NonPersonalizedAdSense";

/**
 * Carga única del script de AdSense. Los bloques (`AdSlot`) solo se
 * renderizan cuando este script está presente.
 *
 * Con `NEXT_PUBLIC_ADSENSE_NPA=true` se usa un cargador que fija el flag de
 * anuncios no personalizados antes de inyectar el script. Sin ese flag se
 * usa la carga optimizada de `next/script`.
 */
export function AdSenseScript() {
  if (!ADSENSE_CLIENT) return null;

  if (ADSENSE_NPA) {
    return <NonPersonalizedAdSense client={ADSENSE_CLIENT} />;
  }

  return (
    <Script
      id="adsbygoogle-init"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
    />
  );
}
