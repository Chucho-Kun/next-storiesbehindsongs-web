/**
 * Predicados y parámetros de `ad_slot_view` (SPEC 31).
 *
 * El evento mide **visibilidad real**, no el momento del `push`: un bloque que
 * AdSense pidió con 200 px de margen pero que el lector nunca tuvo en pantalla
 * no cuenta en el denominador del fill. La lógica vive aquí, separada del
 * componente, para poder probarla sin DOM.
 */

/** Umbral de visibilidad: al menos la mitad del bloque en pantalla. */
export const SLOT_VIEW_THRESHOLD = 0.5;

export type SlotIntersection = {
  isIntersecting: boolean;
  intersectionRatio: number;
};

/**
 * `true` cuando al menos una entrada del observador tiene el bloque visible
 * por encima del umbral. Admite `readonly` porque lo que llega es el array de
 * `IntersectionObserverEntry`.
 */
export function isSlotVisible(entries: readonly SlotIntersection[]): boolean {
  return entries.some(
    (entry) => entry.isIntersecting && entry.intersectionRatio >= SLOT_VIEW_THRESHOLD,
  );
}

export type AdSlotViewParams = {
  ad_slot: string;
  ad_format: string;
  ad_layout: string;
  page_path: string;
};

/**
 * Parámetros del evento. `page_path` sale del pathname (sin query) para no
 * inflar la cardinalidad del informe; `ad_layout` usa `"none"` cuando el
 * bloque no declara layout.
 */
export function adSlotViewParams(input: {
  slot: string;
  format?: string;
  layout?: string;
  pathname: string;
}): AdSlotViewParams {
  return {
    ad_slot: input.slot,
    ad_format: input.format ?? "auto",
    ad_layout: input.layout ?? "none",
    page_path: input.pathname,
  };
}
