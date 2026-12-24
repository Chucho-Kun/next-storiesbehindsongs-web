import type { Metadata } from "next";
import type { AlbumDetail } from "@/db/queries";
import {
  secondsToIsoDuration,
  type AlbumPlaylistItem,
} from "@/lib/album-playlists";
import { albumBatchSeoOverride } from "@/lib/seo-batch-overrides";
import { albumSeoOverride } from "@/lib/seo-overrides";
import { SITE_URL, truncate } from "@/lib/story-seo";

export function albumPath(album: Pick<AlbumDetail, "slug" | "band">): string {
  return `/albums/${album.band.slug}/${album.slug}/`;
}

function albumYear(album: Pick<AlbumDetail, "releaseDate">): string {
  return album.releaseDate.slice(0, 4);
}

export function albumDescription(album: AlbumDetail): string {
  const firstParagraph = album.context.split(/\n{2,}/)[0]?.trim() ?? "";
  if (firstParagraph) return truncate(firstParagraph, 160);
  return `${album.name} by ${album.band.name}, released in ${albumYear(album)}. Listen to the full album.`;
}

export function buildAlbumMetadata(album: AlbumDetail): Metadata {
  const override = albumSeoOverride(album.band.slug, album.slug);
  const batchOverride = override
    ? undefined
    : albumBatchSeoOverride(album.band.slug, album.slug);
  const title =
    override?.title ??
    batchOverride?.title ??
    `${album.name} by ${album.band.name} (${albumYear(album)}) — Full Album`;
  const description = batchOverride?.description ?? albumDescription(album);
  const path = albumPath(album);

  return {
    title: override || batchOverride ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "Stories Behind Songs",
      type: "music.album",
      releaseDate: album.releaseDate,
      musicians: album.band.name,
      ...(album.coverUrl
        ? { images: [{ url: album.coverUrl, alt: `${album.name} cover` }] }
        : {}),
    },
  };
}

export function buildAlbumJsonLd(
  album: AlbumDetail,
  tracks?: readonly AlbumPlaylistItem[] | null,
) {
  const trackList = tracks && tracks.length > 0 ? tracks : null;
  return {
    "@context": "https://schema.org",
    "@type": "MusicAlbum",
    "@id": `${SITE_URL}${albumPath(album)}#musicalbum`,
    name: album.name,
    datePublished: album.releaseDate,
    url: `${SITE_URL}${albumPath(album)}`,
    description: albumDescription(album),
    ...(album.coverUrl ? { image: `${SITE_URL}${album.coverUrl}` } : {}),
    byArtist: {
      "@type": "MusicGroup",
      "@id": `${SITE_URL}/bands/${album.band.slug}/#musicgroup`,
      name: album.band.name,
      url: `${SITE_URL}/bands/${album.band.slug}/`,
    },
    ...(trackList
      ? {
          numTracks: trackList.length,
          track: trackList.map((item, index) => {
            const duration = secondsToIsoDuration(item.durationSeconds);
            return {
              "@type": "MusicRecording",
              position: index + 1,
              name: item.title,
              ...(duration ? { duration } : {}),
            };
          }),
        }
      : {}),
  };
}

export function buildAlbumBreadcrumbJsonLd(album: AlbumDetail) {
  const items = [
    { name: "Home", url: `${SITE_URL}/` },
    { name: album.band.name, url: `${SITE_URL}/bands/${album.band.slug}/` },
    { name: album.name, url: `${SITE_URL}${albumPath(album)}` },
  ];

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
