export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

/**
 * Fuerza anuncios no personalizados en todas las regiones. Útil como modo
 * intermedio mientras se publica la CMP. AdSense ya sirve NPA en el EEE sin
 * consentimiento; este interruptor lo extiende a todo el tráfico.
 */
export const ADSENSE_NPA = process.env.NEXT_PUBLIC_ADSENSE_NPA === "true";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://storiesbehindsongs.com";

type EventParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/**
 * Envía un evento a GA4. Si el script aún no cargó, lo encola en `dataLayer`
 * con el formato de gtag para no perder eventos de arranque como `pwa_launch`.
 * La taxonomía de eventos vive en `docs/medicion/01-taxonomia-eventos.md`.
 */
export function trackEvent(name: string, params: EventParams = {}): void {
  if (typeof window === "undefined") {
    return;
  }

  if (typeof window.gtag === "function") {
    window.gtag("event", name, params);
    return;
  }

  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push(["event", name, params]);
}
