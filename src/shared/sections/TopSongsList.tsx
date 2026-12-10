import Link from "next/link";
import type { TopSong, TopSongs } from "@/lib/top-songs";
import { AdSlot } from "@/shared/analytics/AdSlot";
import { AlbumCover } from "@/shared/ui/AlbumCover";

/** "Nevermind (1991)" → "Nevermind": el año no forma parte del nombre del álbum. */
function albumName(album: string): string {
  return album.replace(/\s*\(\d{4}\)\s*$/, "").trim();
}

type TopSongsListProps = {
  data: TopSongs;
  bandName: string;
  /** Nombre del álbum (sin año) → slug de `/albums/<band>/<slug>/`. */
  albumSlugs: Record<string, string>;
  /** Nombre del álbum (sin año) → URL de portada. */
  albumCovers: Record<string, string | null>;
  adSlot?: string;
};

export function TopSongsList({
  data,
  bandName,
  albumSlugs,
  albumCovers,
  adSlot,
}: TopSongsListProps) {
  const bandHref = `/bands/${data.band}/`;

  const renderSong = (song: TopSong) => {
    const album = albumName(song.album);
    const albumSlug = albumSlugs[album];
    const albumCover = albumCovers[album] ?? null;

    return (
      <li key={song.rank} className="rounded-lg bg-white p-4 sm:p-6">
        <div className="flex items-stretch gap-3 sm:gap-4">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 self-start items-center justify-center rounded-full bg-article-accent text-lg font-bold text-white"
          >
            {song.rank}
          </span>
          <div className="relative w-20 shrink-0 self-stretch overflow-hidden rounded-sm bg-neutral-100 sm:w-24">
            <AlbumCover
              src={albumCover}
              name={album}
              sizes="(min-width: 640px) 96px, 80px"
              fit="cover"
            />
          </div>
          <div className="min-w-0">
            <h2 translate="no" className="notranslate text-xl font-bold text-title">
              {song.song}
            </h2>
            <p className="mt-0.5 text-sm text-neutral-600">
              {albumSlug ? (
                <Link href={`/albums/${data.band}/${albumSlug}/`} className="hover:underline">
                  {song.album}
                </Link>
              ) : (
                song.album
              )}
            </p>
            <p className="mt-2 leading-relaxed text-neutral-700">{song.note}</p>
            {song.story && (
              <Link
                href={`/read/${data.band}/${song.story}/`}
                className="mt-3 inline-block font-semibold text-title hover:underline"
              >
                Read the story →
              </Link>
            )}
          </div>
        </div>
      </li>
    );
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
      <Link href={bandHref} className="text-sm font-semibold text-title hover:underline">
        ← All {bandName} songs
      </Link>
      <h1 translate="no" className="notranslate mt-3 text-3xl font-bold text-title sm:text-4xl">
        {data.title}
      </h1>
      <p className="mt-3 max-w-3xl leading-relaxed text-neutral-700">{data.intro}</p>

      <ol className="mt-8 space-y-4">{data.songs.slice(0, 10).map(renderSong)}</ol>

      {adSlot && <AdSlot slot={adSlot} minHeight="250px" className="my-8" />}

      <ol start={11} className="space-y-4">
        {data.songs.slice(10).map(renderSong)}
      </ol>

      <p className="mt-8 text-center text-sm text-neutral-600">
        More about{" "}
        <Link href={bandHref} className="font-semibold text-title hover:underline">
          {bandName}
        </Link>
        .
      </p>
    </div>
  );
}
