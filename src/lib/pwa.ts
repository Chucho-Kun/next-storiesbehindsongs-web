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
