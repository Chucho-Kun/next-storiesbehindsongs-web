"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics";
import { resolveBellAction } from "@/lib/pwa";
import { IosInstallDialog } from "@/shared/pwa/IosInstallDialog";
import { PushAlertsDialog } from "@/shared/pwa/PushAlertsDialog";
import {
  trackPushAlertsAvailable,
  usePushAlerts,
} from "@/shared/pwa/usePushAlerts";
import { usePwaInstall } from "@/shared/pwa/usePwaInstall";

const buttonClass =
  "flex h-12 w-12 items-center justify-center rounded-full bg-[#C23434] text-white shadow-lg hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/**
 * Campana flotante: instala la PWA mientras no esté instalada y, cuando ya lo
 * está, abre el alta de alertas. Ver SPEC 28.
 */
export function NotificationBell() {
  const install = usePwaInstall();
  const push = usePushAlerts("fab");
  const alertsDialogRef = useRef<HTMLDialogElement>(null);

  const action = resolveBellAction({
    installed: install.installed,
    installMode: install.mode,
    pushStatus: push.status,
  });

  useEffect(() => {
    if (push.status === "available" || push.status === "subscribed") {
      trackPushAlertsAvailable("fab");
    }
  }, [push.status]);

  if (action === "hidden") return null;

  const label =
    action === "install-prompt"
      ? "Install app"
      : action === "install-guide"
        ? "Add to Home Screen"
        : push.status === "subscribed"
          ? "Alerts are on"
          : push.status === "blocked"
            ? "Notifications are blocked in your browser settings"
            : "Get alerts";

  const variant =
    push.status === "subscribed"
      ? "on"
      : push.status === "blocked"
        ? "blocked"
        : "confirm";

  function handleClick() {
    if (action === "install-prompt") {
      trackEvent("notification_bell_click", { action: "install" });
      void install.install();
      return;
    }

    if (action === "install-guide") {
      trackEvent("notification_bell_click", { action: "install_guide" });
      install.openIosInstructions();
      return;
    }

    if (action === "alerts") {
      trackEvent("notification_bell_click", {
        action: push.status === "subscribed" ? "alerts_on" : "alerts",
      });
      alertsDialogRef.current?.showModal();
    }
  }

  return (
    <>
      {push.error && action === "alerts" ? (
        <p
          role="status"
          className="max-w-48 rounded-md bg-neutral-900 px-3 py-2 text-xs leading-snug text-white shadow-lg"
        >
          {push.error}
        </p>
      ) : null}

      <button
        type="button"
        aria-label={label}
        aria-haspopup={action === "install-prompt" ? undefined : "dialog"}
        onClick={handleClick}
        className={buttonClass}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="h-6 w-6"
          fill="currentColor"
        >
          <path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2zm.995-14.901a1 1 0 1 0-1.99 0A5.002 5.002 0 0 0 3 6c0 1.098-.5 6-2 7h14c-1.5-1-2-5.902-2-7 0-2.42-1.72-4.44-4.005-4.901z" />
        </svg>
      </button>

      {action === "install-guide" ? (
        <IosInstallDialog dialogRef={install.iosDialogRef} />
      ) : null}

      {action === "alerts" ? (
        <PushAlertsDialog
          dialogRef={alertsDialogRef}
          variant={variant}
          busy={push.busy}
          onConfirm={() => void push.enable()}
          onDisable={() => void push.disable()}
        />
      ) : null}
    </>
  );
}
