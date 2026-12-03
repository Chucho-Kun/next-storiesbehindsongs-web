"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import {
  addFavorite,
  favoriteKey,
  isFavoriteInList,
  removeFavorite,
  type Favorite,
} from "@/lib/favorites";
import {
  readFavorites,
  writeFavorites,
  type WriteFavoritesResult,
} from "@/lib/favorites-cookie";
import { StarIcon } from "./StarIcon";
import { useFavorites } from "./useFavorites";

const FULL_MESSAGE =
  "Your favorites list is full. Remove a favorite from My Favorites to add another.";
const BLOCKED_MESSAGE =
  "Your browser is blocking cookies, so favorites cannot be saved.";

function errorMessage(result: WriteFavoritesResult): string {
  return result.ok ? "" : result.reason === "full" ? FULL_MESSAGE : BLOCKED_MESSAGE;
}

export function FavoriteButton({ favorite }: { favorite: Favorite }) {
  const key = favoriteKey(favorite);
  const favorites = useFavorites();
  const saved = isFavoriteInList(favorites, favorite);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  function handleClick() {
    setError(null);
    setStatus("");

    const current = readFavorites();
    const isSaved = isFavoriteInList(current, favorite);

    if (isSaved) {
      const next = removeFavorite(current, key);
      const result = writeFavorites(next);
      if (!result.ok) {
        setError(errorMessage(result));
        return;
      }

      setStatus("Removed from favorites");
      trackEvent("remove_from_favorites", {
        source: "story_hero",
        total: next.length,
      });
      return;
    }

    const added = addFavorite(current, favorite);
    if (!added.ok) {
      setError(FULL_MESSAGE);
      return;
    }

    const result = writeFavorites(added.items);
    if (!result.ok) {
      setError(errorMessage(result));
      return;
    }

    setStatus("Added to favorites");
    trackEvent("add_to_favorites", {
      source: "story_hero",
      total: added.items.length,
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        aria-pressed={saved}
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 border px-6 py-2 text-sm font-bold uppercase tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
          saved
            ? "border-title bg-title text-white hover:brightness-110"
            : "border-title bg-white text-title hover:bg-red-50"
        }`}
      >
        <StarIcon filled={saved} className="h-4 w-4" />
        {saved ? "Remove from my favorites" : "Add to my favorites"}
      </button>
      {error && (
        <p role="alert" className="max-w-xs text-xs text-red-700">
          {error}
        </p>
      )}
      <span role="status" className="sr-only">
        {status}
      </span>
    </div>
  );
}
