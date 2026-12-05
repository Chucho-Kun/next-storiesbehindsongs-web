"use client";

import { useSerwist } from "@serwist/turbopack/react";
import { useEffect, useState } from "react";

export function PwaUpdatePrompt() {
  const { serwist } = useSerwist();
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    if (!serwist) return;

    const onWaiting = () => setWaiting(true);
    serwist.addEventListener("waiting", onWaiting);

    return () => {
      serwist.removeEventListener("waiting", onWaiting);
    };
  }, [serwist]);

  useEffect(() => {
    if (!serwist || !waiting) return;

    const onControlling = () => window.location.reload();
    serwist.addEventListener("controlling", onControlling);

    return () => {
      serwist.removeEventListener("controlling", onControlling);
    };
  }, [serwist, waiting]);

  if (!waiting) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-[60] max-w-[calc(100%-6rem)] rounded-md bg-black px-4 py-3 text-white shadow-lg sm:max-w-sm"
    >
      <p className="text-sm font-bold">A new version is available.</p>
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => serwist?.messageSkipWaiting()}
          className="rounded-sm bg-title px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Refresh
        </button>
        <button
          type="button"
          onClick={() => setWaiting(false)}
          className="text-xs font-bold uppercase tracking-wide text-white/80 underline-offset-4 hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Later
        </button>
      </div>
    </div>
  );
}
