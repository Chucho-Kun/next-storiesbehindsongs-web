"use client";

import { useEffect, useRef } from "react";
import { BsBellFill, BsBellSlashFill } from "react-icons/bs";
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

  // Campana tachada cuando las alertas están apagadas (nunca activadas,
  // recién desactivadas o bloqueadas). En modo instalación se mantiene la
  // campana normal: el estado de las notificaciones todavía no aplica.
  const alertsOff = action === "alerts" && push.status !== "subscribed";
  const BellIcon = alertsOff ? BsBellSlashFill : BsBellFill;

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
        <BellIcon aria-hidden="true" className="h-6 w-6" />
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
