import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import {
  getAlbumsByBand,
  getAllBandSlugs,
  getBandBySlug,
  getBands,
  getPopularStories,
  getRecentStories,
  getShortsByBand,
  getTopTagsByBand,
} from "@/db/queries";
import {
  buildBandBreadcrumbJsonLd,
  buildBandMetadata,
  buildMusicGroupJsonLd,
} from "@/lib/band-seo";
import { jsonLdString } from "@/lib/story-seo";
import { loadBeatlesPlaylist } from "@/lib/top-beatles-songs";
import { loadTopSongs } from "@/lib/top-songs";
import { AdSlot } from "@/shared/analytics/AdSlot";
import { AlbumShelf } from "@/shared/sections/AlbumShelf";
import { BandInfo } from "@/shared/sections/BandInfo";
import { BandsCarousel } from "@/shared/sections/BandsCarousel";
import { ShortsGrid } from "@/shared/sections/ShortsGrid";
import { StoryGrid } from "@/shared/sections/StoryGrid";
import { TopBeatlesSongsTeaser } from "@/shared/sections/TopBeatlesSongsTeaser";
import { Breadcrumb } from "@/shared/ui/Breadcrumb";
import { TagPill } from "@/shared/ui/TagPill";

type Params = { band: string };

const PAGE_SIZE = 20;

// StoryGrid muestra `views`, que ahora cambia con cada visita.
export const revalidate = 60;

const loadBand = cache(getBandBySlug);

export async function generateStaticParams(): Promise<Params[]> {
  const slugs = await getAllBandSlugs();
  return slugs.map((band) => ({ band }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { band: bandSlug } = await params;
  const band = await loadBand(bandSlug);
  if (!band) notFound();

  return buildBandMetadata(band);
}

export default async function BandPage({ params }: { params: Promise<Params> }) {
  const { band: bandSlug } = await params;
  const band = await loadBand(bandSlug);
  if (!band) notFound();

  const [
    albums,
    recentStories,
    popularStories,
    bands,
    topTags,
    shorts,
    topSongs,
    beatlesPlaylist,
  ] = await Promise.all([
    getAlbumsByBand(band.id),
    getRecentStories(PAGE_SIZE, 0, band.slug),
    // Solo el top 5: sin «View More» en la sección de populares.
    getPopularStories(5, 0, undefined, band.slug),
    getBands(8, 0),
    getTopTagsByBand(band.id, 5),
    getShortsByBand(band.slug),
    loadTopSongs(band.slug),
    band.slug === "the-beatles" ? loadBeatlesPlaylist() : Promise.resolve(null),
  ]);

  const jsonLd = [buildBandBreadcrumbJsonLd(band), buildMusicGroupJsonLd(band)];

  return (
    <div className="bg-background">
      {jsonLd.map((data) => (
        <script
          key={data["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(data) }}
        />
      ))}
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-8">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Bands", href: "/bands/" },
            { label: band.name, noTranslate: true },
          ]}
        />
      </div>
      <BandInfo band={band} />
      {topSongs && (
        <section className="mx-auto max-w-[1440px] px-6 pb-2 sm:px-10">
          <Link
            href={`/bands/${band.slug}/top-20/`}
            className="group flex items-center justify-between gap-4 rounded-lg bg-white px-5 py-4"
          >
            <span>
              <span className="block text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Ranked list
              </span>
              <span className="block text-lg font-bold text-title group-hover:underline">
                {topSongs.title}
              </span>
            </span>
            <span aria-hidden="true" className="text-2xl text-title">
              →
            </span>
          </Link>
        </section>
      )}
      {topTags.length > 0 && (
        <section
          aria-labelledby="band-tags"
          className="mx-auto max-w-[1440px] px-6 pb-2 sm:px-10"
        >
          <h2 id="band-tags" className="text-sm font-bold text-neutral-900">
            Main themes in {band.name} songs
          </h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {topTags.map((tag) => (
              <li key={tag.slug}>
                <TagPill tag={tag} count={tag.count} variant="light" />
              </li>
            ))}
          </ul>
        </section>
      )}
      {beatlesPlaylist && <TopBeatlesSongsTeaser videos={beatlesPlaylist.videos} />}
      <AlbumShelf bandSlug={band.slug} albums={albums} />
      <AdSlot
        slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME}
        minHeight="250px"
        className="mx-auto max-w-6xl px-4 py-8 sm:px-8"
      />
      <StoryGrid
        title={`Recent Articles About ${band.name}`}
        baseUrl={`/api/stories/?section=recent&band=${band.slug}`}
        initialStories={recentStories}
      />
      <BandsCarousel bands={bands} />
      <ShortsGrid band={band} shorts={shorts} />
      <StoryGrid
        title={`Most Popular Songs of ${band.name}`}
        baseUrl={`/api/stories/?section=popular&band=${band.slug}`}
        initialStories={popularStories}
      />
    </div>
  );
}
