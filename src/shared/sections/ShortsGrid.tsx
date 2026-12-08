import Link from "next/link";
import type { ShortCard } from "@/db/queries";
import { shortPath } from "@/lib/short-seo";
import { youtubeShortThumbnail } from "@/lib/video-facade";

/** 59 → `0:59`; 65 → `1:05`. Badge de duración, no dato estructurado. */
function durationLabel(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

/**
 * Shorts curados de una banda (SPEC 24). Lista compacta con miniatura vertical
 * `hqdefault` y enlace a `/videoclip/{banda}/{canción}/`.
 */
export function ShortsGrid({
  band,
  shorts,
}: {
  band: { name: string };
  shorts: ShortCard[];
}) {
  if (shorts.length === 0) return null;

  return (
    <section
      aria-labelledby="band-shorts"
      className="mx-auto max-w-[1440px] px-6 py-10 sm:px-10"
    >
      <div className="border-t-2 border-title pt-3">
        <h2 id="band-shorts" className="text-base font-bold text-neutral-900">
          Shorts about {band.name} Songs
        </h2>
        <p className="mt-1 text-[13px] text-neutral-500">
          {shorts.length === 1 ? "1 short video" : `${shorts.length} short videos`} from the
          English YouTube channel.
        </p>
      </div>

      <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {shorts.map((short) => (
          <li key={short.id}>
            <Link
              href={shortPath(short)}
              className="group flex h-full gap-4 rounded-lg bg-white p-2"
            >
              <div className="relative aspect-[9/16] w-[104px] shrink-0 overflow-hidden rounded-md bg-black">
                {/* Miniatura de terceros: no pasa por el optimizador de Next. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={youtubeShortThumbnail(short.shortId)}
                  alt=""
                  width={104}
                  height={185}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                  {durationLabel(short.shortDurationSeconds)}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 transition group-hover:bg-red-700"
                >
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-white">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              </div>

              <div className="flex min-w-0 flex-col py-1">
                <h3
                  translate="no"
                  className="notranslate font-heading text-base font-bold leading-snug text-title group-hover:underline"
                >
                  {short.shortTitle}
                </h3>
                <p
                  translate="no"
                  className="notranslate mt-1 text-[13px] italic text-neutral-500"
                >
                  {short.title}
                </p>
                <p className="mt-2 line-clamp-3 text-[13px] leading-snug text-neutral-700">
                  {short.shortDescription}
                </p>
                <span className="mt-auto pt-2 text-[11px] font-bold uppercase tracking-wide text-neutral-500">
                  Watch the short ›
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
