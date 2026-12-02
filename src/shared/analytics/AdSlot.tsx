"use client";

import { useEffect } from "react";
import { ADSENSE_CLIENT } from "@/lib/analytics";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type AdSlotProps = {
  /** ID numérico del bloque en AdSense. */
  slot?: string;
  /** `auto` deja que AdSense decida el tamaño; `rectangle`, `horizontal`, etc. lo fijan. */
  format?: string;
  className?: string;
  label?: string;
};

/**
 * Bloque de anuncio manual. No renderiza nada si faltan el cliente o el
 * slot, ni en desarrollo si `NEXT_PUBLIC_ADSENSE_CLIENT` no está definido.
 */
export function AdSlot({
  slot,
  format = "auto",
  className,
  label = "Advertisement",
}: AdSlotProps) {
  useEffect(() => {
    if (!ADSENSE_CLIENT || !slot) return;

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // El script aún no cargó o el bloque ya se inicializó: AdSense
      // reintenta en la siguiente navegación. No rompemos la página.
    }
  }, [slot]);

  if (!ADSENSE_CLIENT || !slot) return null;

  return (
    <div className={className} aria-label={label} role="complementary">
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
