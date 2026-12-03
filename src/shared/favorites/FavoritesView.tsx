"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import {
  favoriteKey,
  removeFavorite,
  type Favorite,
} from "@/lib/favorites";
import { readFavorites, writeFavorites } from "@/lib/favorites-cookie";
import { FavoriteCard } from "./FavoriteCard";
import { FavoritePlayer } from "./FavoritePlayer";
import { StarIcon } from "./StarIcon";
import { useFavorites } from "./useFavorites";

const BLOCKED_MESSAGE =
  "Your browser is blocking cookies, so favorites cannot be changed.";

export function FavoritesView() {
  const favorites = useFavorites();
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const playerRef = useRef<HTMLElement>(null);
  const clearButtonRef = useRef<HTMLButtonElement>(null);
  const confirmClearButtonRef = useRef<HTMLButtonElement>(null);
  const emptyRef = useRef<HTMLAnchorElement>(null);
  const removeButtons = useRef(new Map<string, HTMLButtonElement>());

  const active =
    favorites.find((favorite) => favoriteKey(favorite) === activeKey) ?? null;

  function play(favorite: Favorite) {
    setActiveKey(favoriteKey(favorite));

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    playerRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  function removeFromPage(favorite: Favorite, index: number) {
    setError(null);

    const key = favoriteKey(favorite);
    const current = readFavorites();
    const next = removeFavorite(current, key);
    const result = writeFavorites(next);
    if (!result.ok) {
      setError(BLOCKED_MESSAGE);
      return;
    }

    if (activeKey === key) setActiveKey(null);
    trackEvent("remove_from_favorites", {
      source: "favorites_page",
      total: next.length,
    });

    const nextFocusKey = next[index]
      ? favoriteKey(next[index])
      : next[index - 1]
        ? favoriteKey(next[index - 1])
        : null;

    window.setTimeout(() => {
      if (nextFocusKey) {
        removeButtons.current.get(nextFocusKey)?.focus();
      } else {
        emptyRef.current?.focus();
      }
    }, 0);
  }

  function clearAll() {
    setError(null);

    const result = writeFavorites([]);
    if (!result.ok) {
      setError(BLOCKED_MESSAGE);
      return;
    }

    setActiveKey(null);
    setConfirmClear(false);
    trackEvent("remove_from_favorites", {
      source: "clear_all",
      total: 0,
    });

    window.setTimeout(() => emptyRef.current?.focus(), 0);
  }

  function cancelClear() {
    setConfirmClear(false);
    window.setTimeout(() => clearButtonRef.current?.focus(), 0);
  }

  function openClearConfirmation() {
    setConfirmClear(true);
    window.setTimeout(() => confirmClearButtonRef.current?.focus(), 0);
  }

  return (
    <div className="mt-6 space-y-6">
      {favorites.length > 0 && (
        <section
          ref={playerRef}
          aria-label="Favorites video player"
          className="scroll-mt-24"
        >
          <FavoritePlayer favorite={active} />
        </section>
      )}

      {favorites.length === 0 ? (
        <div className="rounded-lg bg-white p-8 text-center">
          <StarIcon className="mx-auto h-10 w-10 text-title" />
          <p className="mt-3 text-neutral-700">
            You haven&apos;t saved any favorites yet.
          </p>
          <noscript>
            <p className="mt-2 text-sm text-neutral-600">
              Favorites need JavaScript to load in this browser.
            </p>
          </noscript>
          <Link
            ref={emptyRef}
            href="/"
            className="mt-4 inline-block bg-title px-6 py-2 text-sm font-bold uppercase tracking-wide text-white hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
          >
            Browse stories
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-bold text-neutral-700">
              {favorites.length}{" "}
              {favorites.length === 1 ? "favorite" : "favorites"}
            </p>
            {confirmClear ? (
              <div className="flex flex-wrap items-center gap-2">
                <span role="alert" className="text-sm text-neutral-700">
                  {favorites.length === 1
                    ? "Remove your only favorite?"
                    : `Remove all ${favorites.length} favorites?`}
                </span>
                <button
                  ref={confirmClearButtonRef}
                  type="button"
                  onClick={clearAll}
                  className="bg-title px-3 py-2 text-xs font-bold uppercase tracking-wide text-white hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                >
                  Yes, clear all
                </button>
                <button
                  type="button"
                  onClick={cancelClear}
                  className="border border-neutral-400 px-3 py-2 text-xs font-bold uppercase tracking-wide text-neutral-700 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                ref={clearButtonRef}
                type="button"
                onClick={openClearConfirmation}
                className="border border-title px-3 py-2 text-xs font-bold uppercase tracking-wide text-title hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-title"
              >
                Clear all
              </button>
            )}
          </div>

          <ul className="grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {favorites.map((favorite, index) => {
              const key = favoriteKey(favorite);
              return (
                <FavoriteCard
                  key={key}
                  favorite={favorite}
                  active={key === activeKey}
                  onPlay={() => play(favorite)}
                  onRemove={() => removeFromPage(favorite, index)}
                  removeButtonRef={(element) => {
                    if (element) removeButtons.current.set(key, element);
                    else removeButtons.current.delete(key);
                  }}
                />
              );
            })}
          </ul>

          <p className="text-xs text-neutral-500">
            Favorites are stored only in this browser for up to one year.
          </p>
        </>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
