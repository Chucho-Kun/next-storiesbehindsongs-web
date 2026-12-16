import type { Metadata } from "next";
import type { BandDetail } from "@/db/queries";
import { bandBatchSeoOverride } from "@/lib/seo-batch-overrides";
import { bandSeoOverride } from "@/lib/seo-overrides";
import { SITE_URL, truncate } from "@/lib/story-seo";

export function bandPath(band: Pick<BandDetail, "slug">): string {
  return `/bands/${band.slug}/`;
}

function bandDescription(band: BandDetail): string {
  const firstParagraph = band.description.split("\n\n")[0];
  return truncate(
    firstParagraph || `Discover the stories behind the songs of ${band.name}.`,
    160,
  );
}

export function buildBandMetadata(band: BandDetail): Metadata {
  const override = bandSeoOverride(band.slug);
  const batchOverride = override ? undefined : bandBatchSeoOverride(band.slug);
  const title = override?.title ?? batchOverride?.title ?? `${band.name} Song Stories`;
  const baseDescription = bandDescription(band);
  const description =
    batchOverride?.description ??
    (override?.descriptionPrefix
      ? truncate(`${override.descriptionPrefix} ${baseDescription}`, 160)
      : baseDescription);
  const path = bandPath(band);

  return {
    title: override || batchOverride ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "Stories Behind Songs",
      type: "website",
      images: [{ url: band.logoPath, alt: `${band.name} logo` }],
    },
  };
}

export function buildBandBreadcrumbJsonLd(band: BandDetail) {
  const items = [
    { name: "Home", url: `${SITE_URL}/` },
    { name: "Bands", url: `${SITE_URL}/bands/` },
    { name: band.name, url: `${SITE_URL}${bandPath(band)}` },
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

export function buildMusicGroupJsonLd(band: BandDetail) {
  return {
    "@context": "https://schema.org",
    "@type": "MusicGroup",
    "@id": `${SITE_URL}/bands/${band.slug}/#musicgroup`,
    name: band.name,
    url: `${SITE_URL}${bandPath(band)}`,
    image: `${SITE_URL}${band.logoPath}`,
    description: bandDescription(band),
    ...(band.genre && { genre: band.genre }),
    ...(band.founded && { foundingDate: band.founded }),
    ...(band.location && { foundingLocation: { "@type": "Place", name: band.location } }),
  };
}
