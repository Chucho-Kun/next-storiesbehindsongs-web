import { ADSENSE_CLIENT, ADSENSE_NPA } from "@/lib/analytics";
import { NonPersonalizedAdSense } from "./NonPersonalizedAdSense";

/**
 * Carga única del script de AdSense. Los bloques (`AdSlot`) solo se
 * renderizan cuando este script está presente.
 *
 * SPEC 31: se elimina `next/script` de esta ruta. React 19 iza los
 * `<script async>` al `<head>` por sí solo, así que el tag queda donde AdSense
 * lo espera y desaparece el warning `AdSense head tag doesn't support
 * data-nscript attribute` (lo provocaba el atributo que añade `next/script`).
 *
 * Con `NEXT_PUBLIC_ADSENSE_NPA=true` se conserva el cargador por efecto, que
 * fija `requestNonPersonalizedAds` antes de inyectar el script. Ahí el orden
 * importa y el izado de React no lo garantiza.
 */
export function AdSenseScript() {
  if (!ADSENSE_CLIENT) return null;

  if (ADSENSE_NPA) {
    return <NonPersonalizedAdSense client={ADSENSE_CLIENT} />;
  }

  return (
    <script
      async
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
    />
  );
}
