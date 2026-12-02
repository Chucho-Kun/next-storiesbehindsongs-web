import { GoogleAnalytics as NextGoogleAnalytics } from "@next/third-parties/google";
import { GA_MEASUREMENT_ID } from "@/lib/analytics";

/**
 * GA4 vía `@next/third-parties`. No renderiza nada si falta el ID, así que
 * el sitio funciona igual en local y en previews sin medición.
 */
export function GoogleAnalytics() {
  if (!GA_MEASUREMENT_ID) return null;

  return <NextGoogleAnalytics gaId={GA_MEASUREMENT_ID} />;
}
