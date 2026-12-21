"use client";

import { useEffect, useRef } from "react";
import {
  adSlotLayout,
  adSlotViewParams,
  isSlotVisible,
  SLOT_VIEW_THRESHOLD,
} from "@/lib/ad-slot";
import { ADSENSE_CLIENT, trackEvent } from "@/lib/analytics";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type AdSlotProps = {
  /** ID numérico del bloque en AdSense. */
  slot?: string;
  /** `auto` (display), `fluid` (in-article/in-feed) o `autorelaxed` (multiplex). */
  format?: string;
  /** `in-article` para el bloque dentro del artículo. */
  layout?: string;
  /** `data-ad-layout-key` que AdSense entrega para el bloque in-feed. */
  layoutKey?: string;
  className?: string;
  label?: string;
  /** Altura reservada mientras el bloque no llena. Se conserva para evitar CLS. */
  minHeight?: string;
  /**
   * Ancho fijo en px para un bloque no responsive (SPEC 35). Requiere `height`
   * positiva; sin ambos se mantiene el layout responsive actual.
   */
  width?: number;
  /** Alto fijo en px para un bloque no responsive (SPEC 35). */
  height?: number;
};

/**
 * Bloque de anuncio manual. No renderiza nada si faltan el cliente o el slot.
 *
 * El `<ins>` se renderiza en el HTML, pero el `push` se hace cuando el bloque
 * entra en el viewport (200 px de margen). Así AdSense no descarga ni ejecuta
 * el anuncio hasta que hace falta. La altura se reserva siempre: si AdSense no
 * llena, el hueco se conserva para no provocar CLS (SPEC 22).
 *
 * SPEC 31: además del `push`, un segundo observador emite `ad_slot_view`
 * cuando el bloque está realmente visible. El denominador del fill son bloques
 * que una persona vio, no bloques montados; por eso el evento no depende de que
 * el `push` haya funcionado.
 */
export function AdSlot({
  slot,
  format = "auto",
  layout,
  layoutKey,
  className,
  label = "Advertisement",
  minHeight = "280px",
  width,
  height,
}: AdSlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const layoutStyles = adSlotLayout({ format, layout, minHeight, width, height });
  const pushedRef = useRef(false);
  const viewedRef = useRef(false);

  useEffect(() => {
    if (!ADSENSE_CLIENT || !slot) return;
    const node = containerRef.current;
    if (!node) return;
    const slotId: string = slot;

    function pushOnce() {
      if (pushedRef.current) return;
      pushedRef.current = true;

      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // El script aún no cargó o el bloque ya se inicializó.
      }
    }

    function viewOnce() {
      if (viewedRef.current) return;
      viewedRef.current = true;

      trackEvent(
        "ad_slot_view",
        adSlotViewParams({
          slot: slotId,
          format,
          layout,
          pathname: window.location.pathname,
        }),
      );
    }

    if (typeof IntersectionObserver === "undefined") {
      pushOnce();
      viewOnce();
      return;
    }

    const pushObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          pushObserver.disconnect();
          pushOnce();
        }
      },
      { rootMargin: "200px 0px" },
    );

    const viewObserver = new IntersectionObserver(
      (entries) => {
        if (!isSlotVisible(entries)) return;
        viewObserver.disconnect();
        viewOnce();
      },
      { threshold: SLOT_VIEW_THRESHOLD },
    );

    pushObserver.observe(node);
    viewObserver.observe(node);

    return () => {
      pushObserver.disconnect();
      viewObserver.disconnect();
    };
  }, [slot, format, layout]);

  if (!ADSENSE_CLIENT || !slot) return null;

  return (
    <div
      ref={containerRef}
      className={className}
      style={layoutStyles.containerStyle}
      aria-label={label}
      role="complementary"
    >
      <ins
        className="adsbygoogle"
        style={layoutStyles.insStyle}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        data-ad-layout={layout}
        data-ad-layout-key={layoutKey}
        data-full-width-responsive={layoutStyles.fullWidthResponsive}
      />
    </div>
  );
}
