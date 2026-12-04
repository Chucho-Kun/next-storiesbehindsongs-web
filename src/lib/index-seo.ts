import type { Metadata } from "next";
import type { BandIndexItem, VideoIndexItem } from "@/db/queries";
import { SITE_URL } from "@/lib/story-seo";

const BANDS_PATH = "/bands/";
const VIDEOS_PATH = "/videos/";

export function buildBandsIndexMetadata(count: number): Metadata {
  const title = "All Bands";
  const description = `Browse the ${count} bands covered by Stories Behind Songs, with their genre, country, founding year and song stories.`;

  return {
    title,
    description,
    alternates: { canonical: BANDS_PATH },
    openGraph: {
      title,
      description,
      url: BANDS_PATH,
      siteName: "Stories Behind Songs",
      type: "website",
    },
  };
}

export function buildBandsIndexJsonLd(bands: BandIndexItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "All Bands",
    url: `${SITE_URL}${BANDS_PATH}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: bands.length,
      itemListElement: bands.map((band, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: band.name,
        url: `${SITE_URL}${BANDS_PATH}${band.slug}/`,
      })),
    },
  };
}

export function buildBandsIndexBreadcrumbJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Bands", item: `${SITE_URL}${BANDS_PATH}` },
    ],
  };
}

export function buildVideosIndexMetadata(count: number): Metadata {
  const title = "All Music Videos";
  const description = `Watch the ${count} music videos behind the stories, grouped by band and linked to the full article.`;

  return {
    title,
    description,
    alternates: { canonical: VIDEOS_PATH },
    openGraph: {
      title,
      description,
      url: VIDEOS_PATH,
      siteName: "Stories Behind Songs",
      type: "website",
    },
  };
}

export function buildVideosIndexJsonLd(videos: VideoIndexItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "All Music Videos",
    url: `${SITE_URL}${VIDEOS_PATH}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: videos.length,
      itemListElement: videos.map((video, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: `${video.title} by ${video.band.name}`,
        url: `${SITE_URL}${VIDEOS_PATH}${video.band.slug}/${video.slug}/`,
      })),
    },
  };
}

export function buildVideosIndexBreadcrumbJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Videos", item: `${SITE_URL}${VIDEOS_PATH}` },
    ],
  };
}
