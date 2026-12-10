"use client";

import { useId, type RefObject } from "react";

export type PushAlertsDialogVariant = "confirm" | "on" | "blocked";

type PushAlertsDialogProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  onConfirm: () => void;
  onDisable?: () => void;
  busy: boolean;
  /** `confirm` es la variante histórica del footer y la tarjeta. */
  variant?: PushAlertsDialogVariant;
};

const primaryClass =
  "inline-flex min-h-11 items-center justify-center rounded-sm bg-title px-5 py-2 text-sm font-bold uppercase tracking-wide text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-title disabled:opacity-60";

const secondaryClass =
  "inline-flex min-h-11 items-center justify-center rounded-sm px-5 py-2 text-sm font-bold uppercase tracking-wide text-neutral-700 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-title disabled:opacity-60";

/**
 * Diálogo nativo compartido por el footer, la tarjeta de la ficha y la
 * campana. Explica el permiso antes de pedirlo; el navegador solo lo muestra
 * tras un clic. El `id` se genera por instancia para no duplicarse en el DOM.
 */
export function PushAlertsDialog({
  dialogRef,
  onConfirm,
  onDisable,
  busy,
  variant = "confirm",
}: PushAlertsDialogProps) {
  const titleId = useId();

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="max-w-sm rounded-lg bg-white p-6 text-left text-neutral-900 shadow-xl backdrop:bg-black/50"
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
    >
      <h2 id={titleId} className="font-heading text-xl font-bold text-title">
        {variant === "confirm"
          ? "Get alerts"
          : variant === "on"
            ? "Alerts are on"
            : "Notifications are blocked"}
      </h2>

      {variant === "confirm" ? (
        <>
          <p className="mt-3 text-sm leading-relaxed">
            One alert when a new story or section goes live. No spam. You can
            turn it off anytime.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                dialogRef.current?.close();
                onConfirm();
              }}
              className={primaryClass}
            >
              Turn on alerts
            </button>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className={secondaryClass}
            >
              Not now
            </button>
          </div>
        </>
      ) : null}

      {variant === "on" ? (
        <>
          <p className="mt-3 text-sm leading-relaxed">
            You&apos;ll get one alert when a new story or section goes live.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                dialogRef.current?.close();
                onDisable?.();
              }}
              className={primaryClass}
            >
              Turn off alerts
            </button>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className={secondaryClass}
            >
              Close
            </button>
          </div>
        </>
      ) : null}

      {variant === "blocked" ? (
        <>
          <p className="mt-3 text-sm leading-relaxed">
            Allow notifications for this site in your browser settings, then
            try again.
          </p>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className={`${primaryClass} mt-6 w-full`}
          >
            Close
          </button>
        </>
      ) : null}
    </dialog>
  );
}
