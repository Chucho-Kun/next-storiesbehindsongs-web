"use client";

import Image from "next/image";
import { useState } from "react";

/** Si la portada no existe o falla la carga, muestra un recuadro neutro con el
 * nombre del álbum. La portada pasa por `next/image`: el optimizador sirve el
 * ancho real del hueco (SPEC 22), no el WebP completo de 1000 px. */
export function AlbumCover({
  src,
  name,
  sizes = "224px",
  fit = "contain",
}: {
  src: string | null;
  name: string;
  sizes?: string;
  /** `cover` llena el hueco recortando; `contain` conserva la portada entera. */
  fit?: "contain" | "cover";
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        translate="no"
        className="notranslate flex h-full w-full items-center justify-center bg-neutral-800 p-3 text-center text-sm font-semibold text-neutral-300"
      >
        {name}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={`${name} cover`}
      fill
      sizes={sizes}
      onError={() => setFailed(true)}
      translate="no"
      className={`notranslate ${fit === "cover" ? "object-cover" : "object-contain"}`}
    />
  );
}
