"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";
import { sanitizeNotificationId } from "@/lib/push-open";

/**
 * Emite `push_open` cuando una página del sitio se abre con
 * `utm_source=push`, una vez por etiqueta y sesión. No limpia la URL.
 */
export function PushOpenTracker() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("utm_source") !== "push") return;

    const notificationId = sanitizeNotificationId(params.get("utm_content"));
    const key = `sbs_push_open_${notificationId}`;

    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Sin sessionStorage se emite una vez por carga.
    }

    trackEvent("push_open", { notification_id: notificationId });
  }, []);

  return null;
}
