import Image from "next/image";
import Link from "next/link";
import { getPopularAlbums } from "@/db/queries";
import { AlbumCover } from "@/shared/ui/AlbumCover";

export async function PopularAlbums() {
  const albums = await getPopularAlbums(10);

  if (albums.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1440px] px-6 py-10 sm:px-10">
      <h2 className="flex items-center gap-2 text-base font-bold text-neutral-900">
        <Image src="/brand/section-mark.svg" alt="" width={30} height={30} aria-hidden="true" />
        Albums More Popular
      </h2>
      <ul className="mt-4 flex flex-nowrap items-center justify-start gap-2 overflow-x-auto [scrollbar-width:none] xl:justify-center xl:overflow-visible [&::-webkit-scrollbar]:hidden">
        {albums.map((album) => (
          <li
            key={album.id}
            className="w-[120px] shrink-0 xl:w-auto xl:min-w-0 xl:flex-1 xl:max-w-[120px]"
          >
            <Link
              href={`/albums/${album.band.slug}/${album.slug}/`}
              aria-label={`${album.name} by ${album.band.name}`}
              className="relative block aspect-square overflow-hidden rounded-lg border-2 border-[#efefef] bg-white transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-title"
            >
              <AlbumCover src={album.coverUrl} name={album.name} sizes="120px" fit="cover" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
