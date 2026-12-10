import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getAlbumsByBand, getAllStorySlugs, getBandBySlug } from "@/db/queries";
import { jsonLdString } from "@/lib/story-seo";
import {
  listTopSongs,
  loadTopSongs,
  unknownStoryLinks,
  type TopSongs,
} from "@/lib/top-songs";
import { buildTopSongsJsonLd, buildTopSongsMetadata } from "@/lib/top-songs-seo";
import { TopSongsList } from "@/shared/sections/TopSongsList";
import { Breadcrumb } from "@/shared/ui/Breadcrumb";

type Params = { band: string };
type StorySlug = { band: string; song: string };

const loadBand = cache(getBandBySlug);
const loadAllStorySlugs = cache(getAllStorySlugs);
const loadStoryList = cache(loadTopSongs);

function knownStories(all: StorySlug[], band: string): Set<string> {
  return new Set(
    all.filter((story) => story.band === band).map((story) => story.song),
  );
}

/** Falla el build si el JSON apunta a una ficha que ya no existe. */
function assertStoriesExist(list: TopSongs, all: StorySlug[]) {
  const missing = unknownStoryLinks(list, knownStories(all, list.band));
  if (missing.length > 0) {
    throw new Error(
      `content/top-songs/${list.band}.json: unknown stories: ${missing.join(", ")}`,
    );
  }
}

/** Solo las bandas con archivo en `content/top-songs/` generan la ruta. */
export async function generateStaticParams(): Promise<Params[]> {
  const [lists, allSlugs] = await Promise.all([listTopSongs(), loadAllStorySlugs()]);
  for (const list of lists) assertStoriesExist(list, allSlugs);
  return lists.map((list) => ({ band: list.band }));
}

async function loadList(bandSlug: string): Promise<{ bandName: string; data: TopSongs } | null> {
  const [band, data, allSlugs] = await Promise.all([
    loadBand(bandSlug),
    loadStoryList(bandSlug),
    loadAllStorySlugs(),
  ]);
  if (!band || !data || data.band !== band.slug) return null;

  assertStoriesExist(data, allSlugs);
  return { bandName: band.name, data };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { band } = await params;
  const loaded = await loadList(band);
  if (!loaded) notFound();

  return buildTopSongsMetadata(loaded.data, loaded.bandName);
}

export default async function TopSongsPage({ params }: { params: Promise<Params> }) {
  const { band: bandSlug } = await params;
  const loaded = await loadList(bandSlug);
  if (!loaded) notFound();

  const { bandName, data } = loaded;
  const band = await loadBand(bandSlug);
  if (!band) notFound();

  const albums = await getAlbumsByBand(band.id);
  const albumSlugs = Object.fromEntries(albums.map((album) => [album.name, album.slug]));
  const albumCovers = Object.fromEntries(albums.map((album) => [album.name, album.coverUrl]));
  const jsonLd = buildTopSongsJsonLd(data, bandName);

  return (
    <main className="min-h-screen bg-[#efefef] text-neutral-900">
      {jsonLd.map((entry) => (
        <script
          key={entry["@type"] as string}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(entry) }}
        />
      ))}
      <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-8">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Bands", href: "/bands/" },
            { label: bandName, href: `/bands/${data.band}/`, noTranslate: true },
            { label: "Top 20" },
          ]}
        />
      </div>
      <TopSongsList
        data={data}
        bandName={bandName}
        albumSlugs={albumSlugs}
        albumCovers={albumCovers}
        adSlot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME}
      />
    </main>
  );
}
