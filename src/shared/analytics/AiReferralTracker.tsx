"use client";

import { useEffect, useRef } from "react";
import { classifyAiReferrer } from "@/lib/ai-referrals";

const RETRY_MS = 250;
const MAX_ATTEMPTS = 20;

/**
 * Emite `ai_referral` cuando la visita llega desde un asistente de IA.
 * No escribe cookies ni almacena el referrer completo: solo la familia y la
 * ruta de entrada. Si GA4 aún no cargó, reintenta durante unos segundos.
 */
export function AiReferralTracker() {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;

    const source = classifyAiReferrer(document.referrer);
    if (!source) return;

    sent.current = true;
    const landingPath = window.location.pathname;
    let attempts = 0;

    const send = () => {
      if (typeof window.gtag === "function") {
        window.gtag("event", "ai_referral", { source, landing_path: landingPath });
        return;
      }

      attempts += 1;
      if (attempts < MAX_ATTEMPTS) {
        window.setTimeout(send, RETRY_MS);
      }
    };

    send();
  }, []);

  return null;
}
