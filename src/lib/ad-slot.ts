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

export type AdSlotLayoutInput = {
  format: string;
  layout?: string;
  minHeight: string;
  /** Ancho en px para un bloque de tamaño fijo (SPEC 35). */
  width?: number;
  /** Alto en px para un bloque de tamaño fijo (SPEC 35). */
  height?: number;
};

export type AdSlotLayout = {
  containerStyle: { minHeight: string; width?: string };
  insStyle: {
    display: "block" | "inline-block";
    textAlign?: "center";
    width?: string;
    height?: string;
  };
  fullWidthResponsive: "true" | "false" | undefined;
};

function fixedAdSlotSize(
  width: number | undefined,
  height: number | undefined,
): { width: number; height: number } | null {
  if (typeof width !== "number" || typeof height !== "number") return null;
  if (!Number.isFinite(width) || !Number.isFinite(height)) return null;
  if (width <= 0 || height <= 0) return null;
  return { width, height };
}

/**
 * Estilos y atributo responsive del bloque. Sin ancho y alto válidos conserva
 * el comportamiento responsive actual (`minHeight` reservada, `auto` a ancho
 * completo). Con ambos valores positivos reserva una caja fija y desactiva la
 * expansión responsive; los parámetros de `ad_slot_view` no cambian.
 */
export function adSlotLayout(input: AdSlotLayoutInput): AdSlotLayout {
  const { format, layout, minHeight, width, height } = input;
  const fixed = fixedAdSlotSize(width, height);
  const centered = layout === "in-article" ? { textAlign: "center" as const } : {};

  if (fixed) {
    return {
      containerStyle: { minHeight: `${fixed.height}px`, width: `${fixed.width}px` },
      insStyle: {
        display: "inline-block",
        ...centered,
        width: `${fixed.width}px`,
        height: `${fixed.height}px`,
      },
      fullWidthResponsive: "false",
    };
  }

  return {
    containerStyle: { minHeight },
    insStyle: { display: "block", ...centered },
    fullWidthResponsive: format === "auto" ? "true" : undefined,
  };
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
