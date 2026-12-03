import Link from "next/link";
import type { BandAlbum } from "@/db/queries";
import { AlbumCover } from "@/shared/ui/AlbumCover";

export function AlbumShelf({
  bandSlug,
  albums,
}: {
  bandSlug: string;
  albums: BandAlbum[];
}) {
  if (albums.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1440px] px-6 py-10 sm:px-10">
      <h2 className="mb-4 text-2xl font-bold text-neutral-900">Listen Full Album</h2>
      <ul className="flex snap-x gap-4 overflow-x-auto pb-4">
        {albums.map((album) => {
          const year = album.releaseDate.slice(0, 4);
          return (
            <li key={album.id} className="w-56 shrink-0 snap-start">
              <Link
                href={`/albums/${bandSlug}/${album.slug}/`}
                aria-label={`View ${album.name} (${year}) album page`}
                className="group block"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-neutral-900">
                  <AlbumCover src={album.coverUrl} name={album.name} />
                </div>
                <p
                  translate="no"
                  className="notranslate mt-2 text-center text-sm font-bold group-hover:underline"
                >
                  {album.name}
                </p>
                <p className="text-center text-sm text-muted">{year}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
