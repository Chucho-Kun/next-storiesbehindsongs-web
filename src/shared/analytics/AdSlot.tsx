"use client";

import { useEffect, useRef, useState } from "react";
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
  /** Altura reservada mientras el bloque no llena. Se colapsa si sigue vacío. */
  minHeight?: string;
};

/**
 * Bloque de anuncio manual. No renderiza nada si faltan el cliente o el slot.
 *
 * El `<ins>` se renderiza en el HTML, pero el `push` se hace cuando el bloque
 * entra en el viewport (200 px de margen). Así AdSense no descarga ni ejecuta
 * el anuncio hasta que hace falta. Si a los 5 s sigue sin llenar, se retira la
 * altura reservada para no dejar un hueco vacío.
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
  const [visible, setVisible] = useState(false);
  const [reserved, setReserved] = useState(true);

  useEffect(() => {
    if (!ADSENSE_CLIENT || !slot) return;
    const node = containerRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [slot]);

  useEffect(() => {
    if (!visible || pushedRef.current) return;
    pushedRef.current = true;

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // El script aún no cargó o el bloque ya se inicializó.
    }

    const timer = window.setTimeout(() => {
      const ins = containerRef.current?.querySelector("ins.adsbygoogle");
      if (ins && ins.getAttribute("data-ad-status") !== "filled") {
        setReserved(false);
      }
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!ADSENSE_CLIENT || !slot) return null;

  return (
    <div
      ref={containerRef}
      className={className}
      style={reserved ? { minHeight } : undefined}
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
