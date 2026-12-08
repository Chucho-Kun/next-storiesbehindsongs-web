"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";
import { LINK_BUTTON_CLASS } from "@/shared/ui/LinkButton";

/**
 * Enlace con la apariencia de `LinkButton` que emite un evento de GA4 al
 * pulsar y navega. No bloquea la navegación ni los clics con modificador.
 */
export function TrackedLinkButton({
  href,
  event,
  params,
  children,
}: {
  href: string;
  event: string;
  params?: Record<string, string | number | boolean | undefined>;
  children: ReactNode;
}) {
  return (
    <Link href={href} onClick={() => trackEvent(event, params ?? {})} className={LINK_BUTTON_CLASS}>
      {children}
    </Link>
  );
}
