"use client";

import { useSyncExternalStore } from "react";
import { FAVORITES_EVENT, type Favorite } from "@/lib/favorites";
import { readFavorites } from "@/lib/favorites-cookie";

const EMPTY_FAVORITES: Favorite[] = [];

function subscribe(onStoreChange: () => void) {
  window.addEventListener(FAVORITES_EVENT, onStoreChange);
  window.addEventListener("focus", onStoreChange);

  return () => {
    window.removeEventListener(FAVORITES_EVENT, onStoreChange);
    window.removeEventListener("focus", onStoreChange);
  };
}

function getSnapshot(): Favorite[] {
  return readFavorites();
}

function getServerSnapshot(): Favorite[] {
  return EMPTY_FAVORITES;
}

export function useFavorites(): Favorite[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const subscribeNoop = () => () => {};

/** `false` during SSR/hydration, `true` once the client is live. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}
