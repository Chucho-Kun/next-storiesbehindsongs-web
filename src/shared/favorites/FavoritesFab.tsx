"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";
import { StarIcon } from "./StarIcon";
import { useFavorites, useHydrated } from "./useFavorites";

export function FavoritesFab() {
  const pathname = usePathname();
  const favorites = useFavorites();
  const hydrated = useHydrated();

  if (!hydrated || favorites.length === 0) return null;

  const isFavoritesPage =
    pathname === "/favorites/" || pathname === "/favorites";
  if (isFavoritesPage || pathname.startsWith("/admin")) return null;

  return (
    <Link
      href="/favorites/"
      aria-label={`My favorites, ${favorites.length} saved`}
      onClick={() =>
        trackEvent("open_favorites", { total: favorites.length })
      }
      className="fixed bottom-[128px] right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#C23434] text-white shadow-lg hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <StarIcon className="h-6 w-6" />
    </Link>
  );
}
