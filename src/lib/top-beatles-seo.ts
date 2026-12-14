import type { Metadata } from "next";
import { SITE_URL } from "@/lib/story-seo";
import type {
  BeatlesPlaylist,
  BeatlesVideoWithStory,
} from "@/lib/top-beatles-songs";
import { youtubeWatchUrl } from "@/lib/video-facade";

export const BEATLES_TOP_SONGS_PATH = "/top-the-beatles-songs/";
export const BEATLES_TOP_SONGS_TITLE = "Top The Beatles Songs: Videos & Stories";

export function beatlesVideoAnchor(youtubeId: string): string {
  return `#video-${youtubeId}`;
}

export function buildBeatlesTopSongsMetadata(playlist: BeatlesPlaylist): Metadata {
  const description = `All ${playlist.videos.length} vertical The Beatles videos from our playlist, with the song behind each clip and links to the full stories on the site.`;

  return {
    title: { absolute: BEATLES_TOP_SONGS_TITLE },
    description,
    alternates: { canonical: BEATLES_TOP_SONGS_PATH },
    openGraph: {
      title: BEATLES_TOP_SONGS_TITLE,
      description,
      url: BEATLES_TOP_SONGS_PATH,
      siteName: "Stories Behind Songs",
      type: "website",
      images: [{ url: "/bands/the-beatles.webp", alt: "The Beatles logo" }],
    },
  };
}

export type BeatlesTopSongsJsonLdItem = {
  "@type": "ListItem";
  position: number;
  name: string;
  url: string;
};

export type BeatlesTopSongsItemListJsonLd = {
  "@context": "https://schema.org";
  "@type": "ItemList";
  name: string;
  url: string;
  numberOfItems: number;
  itemListElement: BeatlesTopSongsJsonLdItem[];
};

export type BeatlesTopSongsBreadcrumbJsonLdItem = {
  "@type": "ListItem";
  position: number;
  name: string;
  item: string;
};

export type BeatlesTopSongsBreadcrumbJsonLd = {
  "@context": "https://schema.org";
  "@type": "BreadcrumbList";
  itemListElement: BeatlesTopSongsBreadcrumbJsonLdItem[];
};

export type BeatlesTopSongsJsonLd =
  | BeatlesTopSongsItemListJsonLd
  | BeatlesTopSongsBreadcrumbJsonLd;

export function buildBeatlesTopSongsJsonLd(
  videos: readonly BeatlesVideoWithStory[],
): BeatlesTopSongsJsonLd[] {
  const itemList: BeatlesTopSongsItemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Top The Beatles Songs",
    url: `${SITE_URL}${BEATLES_TOP_SONGS_PATH}`,
    numberOfItems: videos.length,
    itemListElement: videos.map((video, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: video.song,
      url: video.story
        ? `${SITE_URL}/read/the-beatles/${video.story}/`
        : youtubeWatchUrl(video.youtubeId),
    })),
  };

  const breadcrumb: BeatlesTopSongsBreadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: "Home", url: `${SITE_URL}/` },
      { name: "Bands", url: `${SITE_URL}/bands/` },
      { name: "The Beatles", url: `${SITE_URL}/bands/the-beatles/` },
      { name: "TOP The Beatles Songs", url: `${SITE_URL}${BEATLES_TOP_SONGS_PATH}` },
    ].map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return [itemList, breadcrumb];
}
