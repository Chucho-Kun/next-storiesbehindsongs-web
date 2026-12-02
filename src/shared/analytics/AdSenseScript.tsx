import Script from "next/script";
import { ADSENSE_CLIENT } from "@/lib/analytics";

/**
 * Carga única del script de AdSense. Los bloques (`AdSlot`) solo se
 * renderizan cuando este script está presente.
 */
export function AdSenseScript() {
  if (!ADSENSE_CLIENT) return null;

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
