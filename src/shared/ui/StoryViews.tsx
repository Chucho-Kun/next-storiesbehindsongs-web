"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Número de visitas de la ficha. Muestra el valor del build en el primer
 * render (para que el HTML del servidor y la hidratación coincidan) y, al
 * montar, incrementa el contador en el servidor y reemplaza el número por el
 * total real.
 *
 * El `useRef` se asigna de forma síncrona antes del `fetch`: así el doble
 * efecto de React en desarrollo no incrementa dos veces la misma historia.
 */
export function StoryViews({
  storyId,
  initialViews,
}: {
  storyId: number;
  initialViews: number;
}) {
  const [views, setViews] = useState(initialViews);
  const lastIncrementedId = useRef<number | null>(null);

  useEffect(() => {
    if (lastIncrementedId.current === storyId) return;
    lastIncrementedId.current = storyId;

    async function increment() {
      try {
        const response = await fetch("/api/views/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ storyId }),
          cache: "no-store",
          keepalive: true,
        });

        if (!response.ok) return;

        const data = (await response.json()) as { views?: unknown };
        if (typeof data.views === "number" && Number.isFinite(data.views)) {
          setViews(data.views);
        }
      } catch {
        // El contador no debe romper la lectura: se conserva el valor inicial.
      }
    }

    void increment();
  }, [storyId]);

  return <>{views}</>;
}
