"use client";

import { useEffect, useRef } from "react";
import { ADSENSE_CLIENT } from "@/lib/analytics";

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
};

/**
 * Bloque de anuncio manual. No renderiza nada si faltan el cliente o el slot.
 *
 * El `<ins>` se renderiza en el HTML, pero el `push` se hace cuando el bloque
 * entra en el viewport (200 px de margen). Así AdSense no descarga ni ejecuta
 * el anuncio hasta que hace falta. La altura se reserva siempre: si AdSense no
 * llena, el hueco se conserva para no provocar CLS (SPEC 22).
 */
export function AdSlot({
  slot,
  format = "auto",
  layout,
  layoutKey,
  className,
  label = "Advertisement",
  minHeight = "280px",
}: AdSlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!ADSENSE_CLIENT || !slot) return;
    const node = containerRef.current;
    if (!node) return;

    function pushOnce() {
      if (pushedRef.current) return;
      pushedRef.current = true;

      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // El script aún no cargó o el bloque ya se inicializó.
      }
    }

    if (typeof IntersectionObserver === "undefined") {
      pushOnce();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          pushOnce();
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, [slot]);

  if (!ADSENSE_CLIENT || !slot) return null;

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ minHeight }}
      aria-label={label}
      role="complementary"
    >
      <ins
        className="adsbygoogle"
        style={{ display: "block", textAlign: layout === "in-article" ? "center" : undefined }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        data-ad-layout={layout}
        data-ad-layout-key={layoutKey}
        data-full-width-responsive={format === "auto" ? "true" : undefined}
      />
    </div>
  );
}
