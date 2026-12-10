"use client";

import { IosInstallDialog } from "@/shared/pwa/IosInstallDialog";
import { usePwaInstall } from "@/shared/pwa/usePwaInstall";

const linkClass =
  "underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

/** Vía permanente de instalación en el footer. La campana ofrece lo mismo. */
export function PwaInstall() {
  const { installed, mode, iosDialogRef, install, openIosInstructions } =
    usePwaInstall();

  if (installed) return null;

  if (mode === "prompt") {
    return (
      <button type="button" onClick={() => void install()} className={linkClass}>
        Install app
      </button>
    );
  }

  if (mode !== "ios") return null;

  return (
    <>
      <button type="button" onClick={openIosInstructions} className={linkClass}>
        Add to Home Screen
      </button>
      <IosInstallDialog dialogRef={iosDialogRef} />
    </>
  );
}
