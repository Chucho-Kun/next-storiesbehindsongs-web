import type { Metadata } from "next";
import { FavoritesView } from "@/shared/favorites/FavoritesView";

export const metadata: Metadata = {
  title: "My Favorites",
  description: "The songs you saved on this device.",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
};

export default function FavoritesPage() {
  return (
    <main className="bg-[#efefef] text-neutral-900">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <h1 className="font-heading text-3xl font-bold text-title">
          My Favorites
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Songs you saved on this device. They stay in this browser.
        </p>
        <FavoritesView />
      </div>
    </main>
  );
}
