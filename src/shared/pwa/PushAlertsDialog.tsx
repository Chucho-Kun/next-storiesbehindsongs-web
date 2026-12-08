"use client";

import type { RefObject } from "react";

type PushAlertsDialogProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  onConfirm: () => void;
  busy: boolean;
};

/**
 * Diálogo nativo compartido por el footer y la tarjeta de la ficha. Explica el
 * permiso antes de pedirlo; el navegador solo lo muestra tras un clic.
 */
export function PushAlertsDialog({
  dialogRef,
  onConfirm,
  busy,
}: PushAlertsDialogProps) {
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="push-alerts-title"
      className="max-w-sm rounded-lg bg-white p-6 text-left text-neutral-900 shadow-xl backdrop:bg-black/50"
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
    >
      <h2 id="push-alerts-title" className="font-heading text-xl font-bold text-title">
        Get alerts
      </h2>
      <p className="mt-3 text-sm leading-relaxed">
        One alert when a new story or section goes live. No spam. You can turn
        it off anytime.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            dialogRef.current?.close();
            onConfirm();
          }}
          className="inline-flex min-h-11 items-center justify-center rounded-sm bg-title px-5 py-2 text-sm font-bold uppercase tracking-wide text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-title disabled:opacity-60"
        >
          Turn on alerts
        </button>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="inline-flex min-h-11 items-center justify-center rounded-sm px-5 py-2 text-sm font-bold uppercase tracking-wide text-neutral-700 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-title"
        >
          Not now
        </button>
      </div>
    </dialog>
  );
}
