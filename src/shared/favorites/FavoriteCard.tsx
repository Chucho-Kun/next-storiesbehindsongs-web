"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Favorite } from "@/lib/favorites";
import { StarIcon } from "./StarIcon";

const ALBUM_BUTTON_CLASS =
  "inline-flex items-center justify-center border border-title px-3 py-2 text-xs font-bold uppercase tracking-wide text-title hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-title";
const ARTICLE_BUTTON_CLASS =
  "inline-flex items-center justify-center bg-title px-3 py-2 text-xs font-bold uppercase tracking-wide text-white hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900";

export function FavoriteCard({
  favorite,
  active,
  onPlay,
  onRemove,
  removeButtonRef,
}: {
  favorite: Favorite;
  active: boolean;
  onPlay: () => void;
  onRemove: () => void;
  removeButtonRef: (element: HTMLButtonElement | null) => void;
}) {
  const [coverFailed, setCoverFailed] = useState(false);

  const albumSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${favorite.band} ${favorite.album} full album`,
  )}`;
  const albumHref = favorite.albumSlug
    ? `/albums/${favorite.bandSlug}/${favorite.albumSlug}/`
    : albumSearchUrl;

  return (
    <li
      className={`overflow-hidden rounded-lg bg-white ${
        active ? "ring-2 ring-title" : ""
      }`}
    >
      <div className="relative aspect-[4/3] w-full">
        <button
          type="button"
          onClick={onPlay}
          aria-label={`Play ${favorite.song} video`}
          className="group absolute inset-0 h-full w-full overflow-hidden bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-title"
        >
          {coverFailed ? (
            <span className="flex h-full w-full items-center justify-center bg-neutral-100 text-neutral-400">
              <StarIcon className="h-12 w-12" />
            </span>
          ) : (
            <Image
              src={favorite.coverPath}
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-200 group-hover:scale-105"
              onError={() => setCoverFailed(true)}
            />
          )}
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/30"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-title shadow">
              <svg
                viewBox="0 0 24 24"
                className="ml-0.5 h-6 w-6"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </span>
          {active && (
            <span className="absolute left-2 top-2 rounded bg-title px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
              Now playing
            </span>
          )}
        </button>
      </div>

      <div className="p-4">
        <h2
          translate="no"
          className="notranslate font-heading text-lg font-bold leading-snug text-title"
        >
          {favorite.song}
        </h2>
        <p
          translate="no"
          className="notranslate text-sm text-neutral-600"
        >
          {favorite.band}
        </p>
        <p className="mt-1 text-sm italic text-neutral-500">
          {favorite.album}
          {favorite.year ? ` · ${favorite.year}` : ""}
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href={`/read/${favorite.bandSlug}/${favorite.songSlug}/`}
            className={ARTICLE_BUTTON_CLASS}
          >
            Read Article
          </Link>
          {favorite.albumSlug ? (
            <Link href={albumHref} className={ALBUM_BUTTON_CLASS}>
              Go to Album
            </Link>
          ) : (
            <a
              href={albumHref}
              target="_blank"
              rel="noopener noreferrer"
              className={ALBUM_BUTTON_CLASS}
            >
              Go to Album
            </a>
          )}
        </div>

        <div className="mt-3 flex justify-end">
          <button
            ref={removeButtonRef}
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${favorite.song} from favorites`}
            className="text-xs text-neutral-500 underline underline-offset-2 hover:text-title focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-title"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
