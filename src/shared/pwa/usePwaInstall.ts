"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { trackEvent } from "@/lib/analytics";
import {
  isIos,
  isStandalone,
  markPwaInstalled,
  PWA_INSTALL_READY_EVENT,
  readPwaInstalled,
  type BeforeInstallPromptEvent,
} from "@/lib/pwa";

export type PwaInstallMode = "prompt" | "ios" | "none";

// Footer y campana comparten el hook; los eventos de estado se emiten una vez
// por carga para no duplicar el denominador de instalación.
let availabilityTracked = false;
let installedTracked = false;

function trackAvailable(platform: "chromium" | "ios") {
  if (availabilityTracked) return;
  availabilityTracked = true;
  trackEvent("pwa_install_available", { platform });
}

function trackInstalled() {
  if (installedTracked) return;
  installedTracked = true;
  trackEvent("pwa_installed");
}

function subscribeNothing() {
  return () => {};
}

function subscribeInstalled(callback: () => void) {
  if (typeof window === "undefined") return () => {};

  const onInstalled = () => {
    markPwaInstalled();
    callback();
  };
  const media = window.matchMedia("(display-mode: standalone)");

  window.addEventListener("appinstalled", onInstalled);
  window.addEventListener("storage", onInstalled);
  media.addEventListener("change", onInstalled);

  return () => {
    window.removeEventListener("appinstalled", onInstalled);
    window.removeEventListener("storage", onInstalled);
    media.removeEventListener("change", onInstalled);
  };
}

/**
 * Lógica de instalación de la PWA que antes vivía dentro de `PwaInstall`.
 * `mode` describe lo que el navegador permite ofrecer; `installed` incluye la
 * marca persistida para no repetir la guía a quien ya instaló.
 */
export function usePwaInstall() {
  const [promptEvent, setPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const iosAvailable = useSyncExternalStore(subscribeNothing, isIos, () => false);
  const installed = useSyncExternalStore(
    subscribeInstalled,
    readPwaInstalled,
    () => true,
  );
  const iosDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const installedNow = readPwaInstalled();

    // Al abrir la app instalada se deja la marca para la próxima visita por
    // el navegador. iOS Safari no ofrece otra señal.
    if (isStandalone()) markPwaInstalled();

    const capturePrompt = () => {
      const event = window.__pwaInstallPrompt;
      if (!event) return;

      setPromptEvent(event);
      if (!installedNow) trackAvailable("chromium");
    };

    const onInstalled = () => {
      markPwaInstalled();
      trackInstalled();
      setPromptEvent(null);
    };

    window.addEventListener(PWA_INSTALL_READY_EVENT, capturePrompt);
    window.addEventListener("appinstalled", onInstalled);

    if (window.__pwaInstallPrompt) {
      capturePrompt();
    }

    if (isIos() && !installedNow) {
      trackAvailable("ios");
    }

    return () => {
      window.removeEventListener(PWA_INSTALL_READY_EVENT, capturePrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!promptEvent) return;

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      trackEvent("pwa_install_prompt", { outcome: choice.outcome });
    } catch {
      // El navegador puede rechazar un prompt reutilizado; se oculta igual.
    } finally {
      setPromptEvent(null);
    }
  }, [promptEvent]);

  const openIosInstructions = useCallback(() => {
    trackEvent("pwa_install_prompt", { outcome: "instructions_opened" });
    iosDialogRef.current?.showModal();
  }, []);

  const mode: PwaInstallMode = promptEvent
    ? "prompt"
    : iosAvailable
      ? "ios"
      : "none";

  return {
    installed,
    mode,
    iosDialogRef,
    install,
    openIosInstructions,
  };
}
