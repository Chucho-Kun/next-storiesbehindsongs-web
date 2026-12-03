"use client";

import Image from "next/image";
import { useState } from "react";

/** Si la portada no existe o falla la carga, muestra un recuadro neutro con el
 * nombre del álbum. Las portadas locales ya llegan optimizadas en WebP. */
export function AlbumCover({
  src,
  name,
  sizes = "224px",
}: {
  src: string | null;
  name: string;
  sizes?: string;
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
      unoptimized
      onError={() => setFailed(true)}
      translate="no"
      className="notranslate object-contain"
    />
  );
}
