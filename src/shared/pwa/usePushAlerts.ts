"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { isIos, isMacSafariOutsideApp, isStandalone } from "@/lib/pwa";

const PUSH_ENABLED = process.env.NEXT_PUBLIC_PUSH_ENABLED === "true";
const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const SERVICE_WORKER_TIMEOUT_MS = 3_000;
const RESYNC_KEY = "sbs_push_resynced";

export type PushPlacement = "footer" | "article" | "fab";
export type PushAlertsStatus =
  | "checking"
  | "hidden"
  | "available"
  | "subscribed"
  | "blocked";

type UsePushAlertsResult = {
  status: PushAlertsStatus;
  error: string | null;
  busy: boolean;
  enable: () => Promise<void>;
  disable: () => Promise<void>;
};

function platform(): "ios" | "other" {
  return isIos() ? "ios" : "other";
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => {
      window.setTimeout(() => resolve(null), ms);
    }),
  ]).catch(() => null);
}

function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let index = 0; index < raw.length; index += 1) {
    bytes[index] = raw.charCodeAt(index);
  }
  return bytes;
}

function subscriptionBody(subscription: PushSubscription) {
  const json = subscription.toJSON();
  if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
    throw new Error("Incomplete push subscription");
  }
  return {
    endpoint: json.endpoint,
    keys: { p256dh: json.keys.p256dh, auth: json.keys.auth },
  };
}

async function postSubscription(subscription: PushSubscription) {
  const response = await fetch("/api/push/subscribe/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-push-request": "1",
    },
    body: JSON.stringify(subscriptionBody(subscription)),
  });

  if (!response.ok) {
    throw new Error(`Subscription request failed with ${response.status}`);
  }
}

function deleteSubscription(endpoint: string) {
  return fetch("/api/push/subscribe/", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ endpoint }),
  });
}

/**
 * Reenvía una suscripción existente una vez por sesión para reinsertar una
 * fila borrada por limpieza o por un despliegue. No resucita endpoints muertos.
 */
async function resyncOnce(subscription: PushSubscription) {
  try {
    if (sessionStorage.getItem(RESYNC_KEY)) return;
    sessionStorage.setItem(RESYNC_KEY, "1");
  } catch {
    // sessionStorage puede estar bloqueado; se reenvía igualmente.
  }

  try {
    await postSubscription(subscription);
  } catch {
    // Un fallo de red no cambia el estado local; el siguiente intento reenvía.
  }
}

/** Una vez por sesión y placement, cuando la UI queda realmente visible. */
export function trackPushAlertsAvailable(placement: PushPlacement) {
  const key = `sbs_push_available_${placement}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    // Sin sessionStorage se emite igual; es preferible medir de más.
  }

  trackEvent("push_alerts_available", { platform: platform(), placement });
}

export function usePushAlerts(placement: PushPlacement): UsePushAlertsResult {
  const [status, setStatus] = useState<PushAlertsStatus>("checking");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const registration = useRef<ServiceWorkerRegistration | null>(null);

  const resolveRegistration = useCallback(async () => {
    if (!("serviceWorker" in navigator)) return null;

    const ready = await withTimeout(
      navigator.serviceWorker.ready,
      SERVICE_WORKER_TIMEOUT_MS,
    );
    if (!ready || !ready.active) return null;

    registration.current = ready;
    return ready;
  }, []);

  const refresh = useCallback(async () => {
    if (!PUSH_ENABLED || !VAPID_PUBLIC_KEY) {
      setStatus("hidden");
      return;
    }
    if (
      typeof window === "undefined" ||
      !("PushManager" in window) ||
      !("Notification" in window) ||
      !("serviceWorker" in navigator)
    ) {
      setStatus("hidden");
      return;
    }

    // En iOS solo se ofrece cuando la PWA corre instalada. Sin instalar,
    // `PwaInstall` mantiene la guía de Add to Home Screen.
    if (isIos() && !isStandalone()) {
      setStatus("hidden");
      return;
    }
    if (isMacSafariOutsideApp()) {
      setStatus("hidden");
      return;
    }

    const ready = await resolveRegistration();
    if (!ready) {
      setStatus("hidden");
      return;
    }

    if (Notification.permission === "denied") {
      setStatus("blocked");
      return;
    }

    if (Notification.permission === "granted") {
      const subscription = await ready.pushManager.getSubscription();
      if (subscription) {
        void resyncOnce(subscription);
        setStatus("subscribed");
        return;
      }
    }

    setStatus("available");
  }, [resolveRegistration]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh();
    }, 0);

    if (!("serviceWorker" in navigator)) {
      return () => window.clearTimeout(timer);
    }

    const onControllerChange = () => {
      void refresh();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    return () => {
      window.clearTimeout(timer);
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange,
      );
    };
  }, [refresh]);

  const enable = useCallback(async () => {
    if (!PUSH_ENABLED || !VAPID_PUBLIC_KEY) return;

    setBusy(true);
    setError(null);

    try {
      const permission = await Notification.requestPermission();
      trackEvent("push_permission_result", {
        result: permission,
        platform: platform(),
        placement,
      });

      if (permission === "denied") {
        setStatus("blocked");
        return;
      }
      if (permission !== "granted") {
        setStatus("available");
        return;
      }

      const ready = registration.current ?? (await resolveRegistration());
      if (!ready) {
        setError("Alerts couldn't be enabled. Try again.");
        return;
      }

      let subscription = await ready.pushManager.getSubscription();
      if (!subscription) {
        subscription = await ready.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: base64UrlToBytes(VAPID_PUBLIC_KEY),
        });
      }

      try {
        await postSubscription(subscription);
      } catch {
        // No se cancela la suscripción del navegador: el siguiente intento la
        // reenvía y una fila borrada se reinserta.
        setStatus("available");
        setError("Alerts couldn't be enabled. Try again.");
        return;
      }

      trackEvent("push_subscribed", { platform: platform(), placement });
      setStatus("subscribed");
    } catch {
      setStatus("available");
      setError("Alerts couldn't be enabled. Try again.");
    } finally {
      setBusy(false);
    }
  }, [placement, resolveRegistration]);

  const disable = useCallback(async () => {
    setBusy(true);
    setError(null);

    try {
      const ready = registration.current ?? (await resolveRegistration());
      const subscription = ready
        ? await ready.pushManager.getSubscription()
        : null;

      if (subscription) {
        const { endpoint } = subscription;
        await subscription.unsubscribe();
        const response = await deleteSubscription(endpoint);
        if (response.ok) {
          trackEvent("push_unsubscribed");
        }
      }

      setStatus("available");
    } catch {
      setError("Alerts couldn't be turned off. Try again.");
    } finally {
      setBusy(false);
    }
  }, [resolveRegistration]);

  return { status, error, busy, enable, disable };
}
