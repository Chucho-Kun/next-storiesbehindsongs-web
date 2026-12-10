export type PwaInstallOutcome = "accepted" | "dismissed";

export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: PwaInstallOutcome; platform: string }>;
};

declare global {
  interface Window {
    __pwaInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export const PWA_INSTALL_READY_EVENT = "pwa-install-prompt-ready";

/** Marca local para no volver a ofrecer la instalación a quien ya la hizo. */
export const PWA_INSTALLED_STORAGE_KEY = "sbs_pwa_installed";

export type BellAction = "install-prompt" | "install-guide" | "alerts" | "hidden";

export type BellActionInputs = {
  installed: boolean;
  installMode: "prompt" | "ios" | "none";
  pushStatus: "checking" | "hidden" | "available" | "subscribed" | "blocked";
};

/**
 * La instalación manda cuando es posible; si no lo es, la campana cae a las
 * alertas para no quedar muerta. Sin ninguna de las dos acciones, se oculta.
 */
export function resolveBellAction({
  installed,
  installMode,
  pushStatus,
}: BellActionInputs): BellAction {
  const pushReady =
    pushStatus === "available" ||
    pushStatus === "subscribed" ||
    pushStatus === "blocked";

  if (installed) return pushReady ? "alerts" : "hidden";
  if (installMode === "prompt") return "install-prompt";
  if (installMode === "ios") return "install-guide";
  return pushReady ? "alerts" : "hidden";
}

export function readPwaInstalled(): boolean {
  if (typeof window === "undefined") return false;
  if (isStandalone()) return true;

  try {
    return window.localStorage.getItem(PWA_INSTALLED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function markPwaInstalled(): void {
  try {
    window.localStorage.setItem(PWA_INSTALLED_STORAGE_KEY, "1");
  } catch {
    // El almacenamiento puede estar bloqueado; la detección por standalone sigue.
  }
}

export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;

  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function isIos(): boolean {
  if (typeof navigator === "undefined") return false;

  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

/**
 * Safari de escritorio fuera del modo app. Web Push de macOS exige Add to
 * Dock; la SPEC 26 no construye esa guía y oculta el botón.
 */
export function isMacSafariOutsideApp(): boolean {
  if (typeof navigator === "undefined" || isStandalone()) return false;

  const ua = navigator.userAgent;
  const isSafari =
    /Safari\//.test(ua) &&
    !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS|Android/.test(ua);

  return isSafari && /Macintosh/.test(ua);
}
