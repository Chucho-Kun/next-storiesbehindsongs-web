import type { Favorite } from "@/lib/favorites";
import { StarIcon } from "./StarIcon";

export function FavoritePlayer({ favorite }: { favorite: Favorite | null }) {
  if (!favorite) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 bg-black text-white">
        <StarIcon className="h-10 w-10 text-neutral-500" />
        <p className="px-4 text-center text-sm text-neutral-300">
          Select a favorite to play its video.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg">
      <p className="bg-black py-2 text-center text-sm font-bold text-white">
        Now playing:{" "}
        <span translate="no" className="notranslate">
          {favorite.song}
        </span>{" "}
        —{" "}
        <span translate="no" className="notranslate">
          {favorite.band}
        </span>
      </p>
      <div className="relative aspect-video w-full bg-black">
        <iframe
          key={favorite.youtubeId}
          src={`https://www.youtube-nocookie.com/embed/${favorite.youtubeId}?autoplay=1`}
          title={`${favorite.song} by ${favorite.band}`}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
    </div>
  );
}
