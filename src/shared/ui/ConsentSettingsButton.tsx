"use client";

import { useState } from "react";

declare global {
  interface Window {
    __tcfapi?: (
      command: string,
      version: number,
      callback: (data: unknown, success: boolean) => void,
    ) => void;
  }
}

/**
 * Reabre el mensaje de consentimiento de la CMP de Google (TCF).
 * Solo funciona en regiones donde el mensaje aplica y ya se cargó.
 */
export function ConsentSettingsButton() {
  const [status, setStatus] = useState<string | null>(null);

  function openSettings() {
    setStatus(null);

    if (typeof window.__tcfapi !== "function") {
      setStatus(
        "No consent message is available for your region, or it has not loaded yet. You can also manage cookies in your browser settings.",
      );
      return;
    }

    window.__tcfapi("displayConsentUi", 2, (_data, success) => {
      if (!success) {
        setStatus(
          "We could not open the consent settings. Please clear this site's cookies and reload the page.",
        );
      }
    });
  }

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={openSettings}
        className="rounded-sm bg-title px-5 py-2 text-sm font-bold uppercase tracking-wide text-white hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        Open privacy settings
      </button>
      {status && (
        <p role="status" className="mt-3 text-sm text-neutral-700">
          {status}
        </p>
      )}
    </div>
  );
}
