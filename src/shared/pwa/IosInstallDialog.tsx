"use client";

import { useId, type RefObject } from "react";

type IosInstallDialogProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
};

/**
 * Guía de instalación en iOS compartida por el footer y la campana. El `id`
 * se genera por instancia porque ambos pueden coexistir en el DOM.
 */
export function IosInstallDialog({ dialogRef }: IosInstallDialogProps) {
  const titleId = useId();

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="max-w-sm rounded-lg bg-white p-6 text-neutral-900 shadow-xl backdrop:bg-black/50"
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
    >
      <h2 id={titleId} className="font-heading text-xl font-bold text-title">
        Install Stories
      </h2>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
        <li>Tap the Share button in Safari.</li>
        <li>Choose Add to Home Screen.</li>
        <li>Tap Add.</li>
      </ol>
      <p className="mt-4 text-sm leading-relaxed">
        After installing, turn on alerts from the bell.
      </p>
      <button
        type="button"
        onClick={() => dialogRef.current?.close()}
        className="mt-6 w-full rounded-sm bg-title px-4 py-2 text-sm font-bold uppercase tracking-wide text-white"
      >
        Got it
      </button>
    </dialog>
  );
}
