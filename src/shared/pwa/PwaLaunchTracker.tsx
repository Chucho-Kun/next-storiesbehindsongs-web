"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";
import { isStandalone } from "@/lib/pwa";

const LAUNCH_KEY = "sbs_pwa_launch_tracked";

export function PwaLaunchTracker() {
  useEffect(() => {
    if (!isStandalone()) return;

    try {
      if (sessionStorage.getItem(LAUNCH_KEY)) return;
      sessionStorage.setItem(LAUNCH_KEY, "1");
    } catch {
      // Private mode can block sessionStorage; still send the event.
    }

    trackEvent("pwa_launch", { display_mode: "standalone" });
  }, []);

  return null;
}
