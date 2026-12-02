import { GoogleTagManager as NextGoogleTagManager } from "@next/third-parties/google";
import { GA_MEASUREMENT_ID, GTM_ID } from "@/lib/analytics";

/**
 * GTM solo se carga si no hay un ID de GA4 directo. Así se evita contar
 * dos veces la misma visita cuando el contenedor también dispara GA4.
 */
export function GoogleTagManager() {
  if (!GTM_ID || GA_MEASUREMENT_ID) return null;

  return <NextGoogleTagManager gtmId={GTM_ID} />;
}
