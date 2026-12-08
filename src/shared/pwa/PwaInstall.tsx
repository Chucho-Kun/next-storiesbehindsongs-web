"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { trackEvent } from "@/lib/analytics";
import {
  isIos,
  isStandalone,
  PWA_INSTALL_READY_EVENT,
  type BeforeInstallPromptEvent,
} from "@/lib/pwa";

function subscribeToDisplayMode(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia("(display-mode: standalone)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function noopSubscribe() {
  return () => {};
}

export function PwaInstall() {
  const [promptEvent, setPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const standalone = useSyncExternalStore(
    subscribeToDisplayMode,
    isStandalone,
    () => true,
  );
  const iosAvailable = useSyncExternalStore(noopSubscribe, isIos, () => false);
  const availableTracked = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (isStandalone()) return;

    const markAvailable = (platform: "chromium" | "ios") => {
      if (availableTracked.current) return;
      availableTracked.current = true;
      trackEvent("pwa_install_available", { platform });
    };

    const capturePrompt = () => {
      const event = window.__pwaInstallPrompt;
      if (!event) return;

      setPromptEvent(event);
      markAvailable("chromium");
    };

    const onInstalled = () => {
      trackEvent("pwa_installed");
      setPromptEvent(null);
    };

    window.addEventListener(PWA_INSTALL_READY_EVENT, capturePrompt);
    window.addEventListener("appinstalled", onInstalled);

    if (window.__pwaInstallPrompt) {
      capturePrompt();
    }

    if (isIos()) {
      markAvailable("ios");
    }

    return () => {
      window.removeEventListener(PWA_INSTALL_READY_EVENT, capturePrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!promptEvent) return;

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      trackEvent("pwa_install_prompt", { outcome: choice.outcome });
      setPromptEvent(null);
    } catch {
      // The browser can reject a reused prompt; leave the button hidden.
      setPromptEvent(null);
    }
  }

  function openIosInstructions() {
    trackEvent("pwa_install_prompt", { outcome: "instructions_opened" });
    dialogRef.current?.showModal();
  }

  if (standalone) return null;

  if (promptEvent) {
    return (
      <button
        type="button"
        onClick={install}
        className="underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        Install app
      </button>
    );
  }

  if (!iosAvailable) return null;

  return (
    <>
      <button
        type="button"
        onClick={openIosInstructions}
        className="underline underline-offset-4 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        Add to Home Screen
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="pwa-ios-title"
        className="max-w-sm rounded-lg bg-white p-6 text-neutral-900 shadow-xl backdrop:bg-black/50"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <h2
          id="pwa-ios-title"
          className="font-heading text-xl font-bold text-title"
        >
          Install Stories
        </h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
          <li>Tap the Share button in Safari.</li>
          <li>Choose Add to Home Screen.</li>
          <li>Tap Add.</li>
        </ol>
        <p className="mt-4 text-sm leading-relaxed">
          After installing, turn on alerts from the footer.
        </p>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="mt-6 w-full rounded-sm bg-title px-4 py-2 text-sm font-bold uppercase tracking-wide text-white"
        >
          Got it
        </button>
      </dialog>
    </>
  );
}
