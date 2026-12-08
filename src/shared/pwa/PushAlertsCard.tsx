"use client";

import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { PushAlertsDialog } from "@/shared/pwa/PushAlertsDialog";
import {
  trackPushAlertsAvailable,
  usePushAlerts,
} from "@/shared/pwa/usePushAlerts";

const SHOWN_KEY = "sbs_push_card_shown";
const DISMISSED_KEY = "sbs_push_card_dismissed";

/**
 * Tarjeta en flujo después de `StoryBody`. Se muestra una vez por sesión y
 * **Not now** la oculta para siempre con `localStorage`.
 */
export function PushAlertsCard() {
  const { status, error, busy, enable } = usePushAlerts("article");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [eligible, setEligible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (localStorage.getItem(DISMISSED_KEY)) {
          setDismissed(true);
          return;
        }
        if (sessionStorage.getItem(SHOWN_KEY)) return;
      } catch {
        // Sin almacenamiento se intenta mostrar igualmente.
      }

      setEligible(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const visible = eligible && !dismissed && status === "available";

  useEffect(() => {
    if (!visible) return;

    try {
      sessionStorage.setItem(SHOWN_KEY, "1");
    } catch {
      // El evento se emite igualmente.
    }
    trackPushAlertsAvailable("article");
  }, [visible]);

  function dismiss() {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // La tarjeta sigue oculta en esta sesión.
    }
    trackEvent("push_alert_dismissed", { placement: "article" });
  }

  if (!visible) return null;

  return (
    <section
      aria-labelledby="push-alerts-card-title"
      className="border border-neutral-300 bg-white p-4 sm:p-6"
    >
      <h2
        id="push-alerts-card-title"
        className="font-heading text-xl font-bold text-title"
      >
        Never miss a story.
      </h2>
      <p className="mt-2 leading-relaxed text-neutral-800">
        One alert when a new story or section goes live.
      </p>
      {error ? (
        <p role="status" className="mt-2 text-sm text-neutral-700">
          {error}
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => dialogRef.current?.showModal()}
          className="inline-flex min-h-11 items-center justify-center rounded-sm bg-title px-5 py-2 text-sm font-bold uppercase tracking-wide text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-title disabled:opacity-60"
        >
          Turn on alerts
        </button>
        <button
          type="button"
          onClick={dismiss}
          className="inline-flex min-h-11 items-center justify-center px-3 py-2 text-sm font-bold uppercase tracking-wide text-neutral-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-title"
        >
          Not now
        </button>
      </div>
      <PushAlertsDialog
        dialogRef={dialogRef}
        onConfirm={() => void enable()}
        busy={busy}
      />
    </section>
  );
}
