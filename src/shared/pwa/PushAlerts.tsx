"use client";

import { useEffect, useRef } from "react";
import { PushAlertsDialog } from "@/shared/pwa/PushAlertsDialog";
import {
  trackPushAlertsAvailable,
  usePushAlerts,
} from "@/shared/pwa/usePushAlerts";

const buttonClass =
  "underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:opacity-60";

/** Vía permanente de alta, junto a Install app en el footer. */
export function PushAlerts() {
  const { status, error, busy, enable, disable } = usePushAlerts("footer");
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (status === "available" || status === "subscribed") {
      trackPushAlertsAvailable("footer");
    }
  }, [status]);

  if (status === "checking" || status === "hidden") return null;

  if (status === "blocked") {
    return (
      <span className="text-center text-[13px] font-normal not-italic">
        Notifications are blocked in your browser settings.
      </span>
    );
  }

  if (status === "subscribed") {
    return (
      <span className="inline-flex flex-wrap items-center justify-center gap-2">
        <span>Alerts on</span>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          disabled={busy}
          onClick={() => void disable()}
          className={buttonClass}
        >
          Turn off
        </button>
      </span>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={() => dialogRef.current?.showModal()}
        className={buttonClass}
      >
        Get alerts
      </button>
      {error ? (
        <span role="status" className="text-[13px] font-normal not-italic">
          {error}
        </span>
      ) : null}
      <PushAlertsDialog
        dialogRef={dialogRef}
        onConfirm={() => void enable()}
        busy={busy}
      />
    </div>
  );
}
