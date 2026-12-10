import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import {
  getAllAlbumSlugs,
  getAlbumBySlugs,
  getPopularStories,
  getStoriesByAlbum,
} from "@/db/queries";
import {
  buildAlbumBreadcrumbJsonLd,
  buildAlbumJsonLd,
  buildAlbumMetadata,
} from "@/lib/album-seo";
import { jsonLdString } from "@/lib/story-seo";
import { AlbumDetail } from "@/shared/sections/AlbumDetail";

type Params = { band: string; album: string };

// Un álbum creado desde el formulario se revalida on-demand y con ISR de 60 s.
export const revalidate = 60;

const loadAlbum = cache(getAlbumBySlugs);

export async function generateStaticParams(): Promise<Params[]> {
  return getAllAlbumSlugs();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { band, album } = await params;
  const data = await loadAlbum(band, album);
  if (!data) notFound();

  return buildAlbumMetadata(data);
}

export default async function AlbumPage({ params }: { params: Promise<Params> }) {
  const { band, album } = await params;
  const data = await loadAlbum(band, album);
  if (!data) notFound();

  const jsonLd = [buildAlbumBreadcrumbJsonLd(data), buildAlbumJsonLd(data)];

  const albumStories = await getStoriesByAlbum(data.band.slug, data.name, undefined, 3);
  const relatedStories =
    albumStories.length > 0
      ? albumStories
      : await getPopularStories(3, 0, undefined, data.band.slug);
  const relatedTitle =
    albumStories.length > 0
      ? "Stories from this album"
      : `More stories from ${data.band.name}`;

  return (
    <>
      {jsonLd.map((entry) => (
        <script
          key={entry["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(entry) }}
        />
      ))}
      <AlbumDetail
        album={data}
        relatedStories={relatedStories}
        relatedTitle={relatedTitle}
        adSlot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME}
      />
    </>
  );
}
