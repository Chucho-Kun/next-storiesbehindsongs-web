import type { Metadata } from "next";
import { SITE_URL } from "@/lib/story-seo";
import type { TopSongs } from "@/lib/top-songs";

export function topSongsPath(band: string): string {
  return `/bands/${band}/top-20/`;
}

export function buildTopSongsMetadata(data: TopSongs, bandName: string): Metadata {
  const path = topSongsPath(data.band);
  const description = `The 20 best ${bandName} songs, ranked, with the stories behind each one. Albums, years and the history of every track.`;

  return {
    title: { absolute: data.title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: data.title,
      description,
      url: path,
      siteName: "Stories Behind Songs",
      type: "article",
    },
  };
}

export type TopSongsJsonLdItem = {
  "@type": "ListItem";
  position: number;
  name: string;
  url?: string;
};

export type TopSongsItemListJsonLd = {
  "@context": "https://schema.org";
  "@type": "ItemList";
  name: string;
  url: string;
  numberOfItems: number;
  itemListElement: TopSongsJsonLdItem[];
};

export type TopSongsBreadcrumbJsonLd = {
  "@context": "https://schema.org";
  "@type": "BreadcrumbList";
  itemListElement: (TopSongsJsonLdItem & { item: string })[];
};

export type TopSongsJsonLd = TopSongsItemListJsonLd | TopSongsBreadcrumbJsonLd;

export function buildTopSongsJsonLd(
  data: TopSongs,
  bandName: string,
): TopSongsJsonLd[] {
  const path = topSongsPath(data.band);
  const itemList: TopSongsItemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: data.title,
    url: `${SITE_URL}${path}`,
    numberOfItems: data.songs.length,
    itemListElement: data.songs.map((song) => ({
      "@type": "ListItem",
      position: song.rank,
      name: song.song,
      ...(song.story
        ? { url: `${SITE_URL}/read/${data.band}/${song.story}/` }
        : {}),
    })),
  };

  const breadcrumb: TopSongsBreadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: "Home", url: `${SITE_URL}/` },
      { name: "Bands", url: `${SITE_URL}/bands/` },
      { name: bandName, url: `${SITE_URL}/bands/${data.band}/` },
      { name: "Top 20", url: `${SITE_URL}${path}` },
    ].map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return [itemList, breadcrumb];
}
