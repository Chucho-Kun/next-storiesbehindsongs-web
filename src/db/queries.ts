import { and, asc, desc, eq, ilike, inArray, ne, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { AlbumSource } from "@/lib/album-sources";
import type { StoryFactSheet } from "@/lib/story-facts";
import { db } from "./index";
import { albums, bands, stories, storyTags, tags } from "./schema";

export type StoryCard = {
  id: number;
  slug: string;
  title: string;
  subtitle: string | null;
  album: string;
  coverPath: string;
  views: number;
  band: { slug: string; name: string; logoPath: string };
};

export type StoryDetail = {
  id: number;
  slug: string;
  title: string;
  subtitle: string | null;
  album: string;
  youtubeId: string;
  bodyHtml: string;
  lyrics: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  factSheet: StoryFactSheet | null;
  contentUpdatedAt: Date | null;
  faqs: { author: string; meaning: string; facts: string; lyrics: string } | null;
  coverPath: string;
  views: number;
  publishedAt: Date;
  band: { slug: string; name: string; logoPath: string };
  tags: { slug: string; name: string }[];
};

export type BandDetail = {
  id: number;
  slug: string;
  name: string;
  logoPath: string;
  location: string;
  countryCode: string;
  founded: string;
  genre: string;
  description: string;
};

export type BandAlbum = {
  id: number;
  slug: string;
  name: string;
  releaseDate: string;
  coverUrl: string | null;
};

export type AlbumDetail = {
  id: number;
  slug: string;
  name: string;
  releaseDate: string;
  context: string;
  coverUrl: string | null;
  sources: AlbumSource[] | null;
  url: string;
  band: { id: number; slug: string; name: string; logoPath: string };
};

export type AdminAlbum = {
  id: number;
  slug: string;
  name: string;
  releaseDate: string;
  context: string;
  url: string;
  coverUrl: string | null;
};

export type BandOption = { id: number; slug: string; name: string };

/** URL pública versionada de la portada; `null` si el álbum no tiene bytes. */
export function coverUrl(album: {
  id: number;
  coverMime: string | null;
  updatedAt: Date;
}): string | null {
  if (!album.coverMime) return null;
  return `/media/albums/${album.id}/cover/?v=${Math.floor(album.updatedAt.getTime() / 1000)}`;
}

export type PopularTag = { slug: string; name: string; count: number };

export type TagDetail = { id: number; slug: string; name: string; storyCount: number };

export type RelatedTag = { slug: string; name: string; sharedCount: number };

export type BandSummary = {
  slug: string;
  name: string;
  logoPath: string;
  storyCount: number;
  description: string;
  genre: string;
};

const storyCardColumns = {
  id: stories.id,
  slug: stories.slug,
  title: stories.title,
  subtitle: stories.subtitle,
  album: stories.album,
  coverPath: stories.coverPath,
  views: stories.views,
  bandSlug: bands.slug,
  bandName: bands.name,
  bandLogoPath: bands.logoPath,
};

function toStoryCard(row: {
  id: number;
  slug: string;
  title: string;
  subtitle: string | null;
  album: string;
  coverPath: string;
  views: number;
  bandSlug: string;
  bandName: string;
  bandLogoPath: string;
}): StoryCard {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    album: row.album,
    coverPath: row.coverPath,
    views: row.views,
    band: { slug: row.bandSlug, name: row.bandName, logoPath: row.bandLogoPath },
  };
}

function tagFilter(tagSlug: string | undefined) {
  if (tagSlug === undefined) return undefined;
  return sql`exists (
    select 1 from ${storyTags}
    inner join ${tags} on ${tags.id} = ${storyTags.tagId}
    where ${storyTags.storyId} = ${stories.id} and ${tags.slug} = ${tagSlug}
  )`;
}

export async function getRecentStories(
  limit: number,
  offset = 0,
  bandSlug?: string,
  tagSlug?: string,
): Promise<StoryCard[]> {
  const rows = await db
    .select(storyCardColumns)
    .from(stories)
    .innerJoin(bands, eq(stories.bandId, bands.id))
    .where(
      and(bandSlug === undefined ? undefined : eq(bands.slug, bandSlug), tagFilter(tagSlug)),
    )
    .orderBy(desc(stories.id))
    .limit(limit)
    .offset(offset);

  return rows.map(toStoryCard);
}

export async function getPopularStories(
  limit: number,
  offset = 0,
  excludeId?: number,
  bandSlug?: string,
  tagSlug?: string,
): Promise<StoryCard[]> {
  const rows = await db
    .select(storyCardColumns)
    .from(stories)
    .innerJoin(bands, eq(stories.bandId, bands.id))
    .where(
      and(
        excludeId === undefined ? undefined : ne(stories.id, excludeId),
        bandSlug === undefined ? undefined : eq(bands.slug, bandSlug),
        tagFilter(tagSlug),
      ),
    )
    .orderBy(desc(stories.views), desc(stories.id))
    .limit(limit)
    .offset(offset);

  return rows.map(toStoryCard);
}

export async function getPopularTags(limit: number, offset = 0): Promise<PopularTag[]> {
  return db
    .select({
      slug: tags.slug,
      name: tags.name,
      count: sql<number>`count(${storyTags.storyId})::int`,
    })
    .from(tags)
    .innerJoin(storyTags, eq(storyTags.tagId, tags.id))
    .groupBy(tags.id)
    .orderBy(desc(sql`count(${storyTags.storyId})`))
    .limit(limit)
    .offset(offset);
}

export async function getTagBySlug(slug: string): Promise<TagDetail | null> {
  const [tag] = await db
    .select({
      id: tags.id,
      slug: tags.slug,
      name: tags.name,
      storyCount: sql<number>`count(${storyTags.storyId})::int`,
    })
    .from(tags)
    .leftJoin(storyTags, eq(storyTags.tagId, tags.id))
    .where(eq(tags.slug, slug))
    .groupBy(tags.id)
    .limit(1);

  return tag ?? null;
}

export async function getAllTagSlugs(): Promise<string[]> {
  const rows = await db
    .selectDistinct({ slug: tags.slug })
    .from(tags)
    .innerJoin(storyTags, eq(storyTags.tagId, tags.id));
  return rows.map((row) => row.slug);
}

export async function getAllTags(): Promise<PopularTag[]> {
  return db
    .select({
      slug: tags.slug,
      name: tags.name,
      count: sql<number>`count(${storyTags.storyId})::int`,
    })
    .from(tags)
    .innerJoin(storyTags, eq(storyTags.tagId, tags.id))
    .groupBy(tags.id)
    .orderBy(desc(sql`count(${storyTags.storyId})`), asc(tags.name));
}

export async function getRelatedTags(tagSlug: string, limit: number): Promise<RelatedTag[]> {
  const current = alias(storyTags, "current_story_tags");
  const currentTag = alias(tags, "current_tag");

  return db
    .select({
      slug: tags.slug,
      name: tags.name,
      sharedCount: sql<number>`count(${storyTags.storyId})::int`,
    })
    .from(currentTag)
    .innerJoin(current, eq(current.tagId, currentTag.id))
    .innerJoin(
      storyTags,
      and(eq(storyTags.storyId, current.storyId), ne(storyTags.tagId, currentTag.id)),
    )
    .innerJoin(tags, eq(tags.id, storyTags.tagId))
    .where(eq(currentTag.slug, tagSlug))
    .groupBy(tags.id)
    .orderBy(desc(sql`count(${storyTags.storyId})`), asc(tags.name))
    .limit(limit);
}

export async function getBands(limit: number, offset = 0): Promise<BandSummary[]> {
  return db
    .select({
      slug: bands.slug,
      name: bands.name,
      logoPath: bands.logoPath,
      description: bands.description,
      genre: bands.genre,
      storyCount: sql<number>`count(${stories.id})::int`,
    })
    .from(bands)
    .leftJoin(stories, eq(stories.bandId, bands.id))
    .groupBy(bands.id)
    .orderBy(desc(sql`count(${stories.id})`))
    .limit(limit)
    .offset(offset);
}

export async function searchStories(
  query: string,
  limit: number,
  offset = 0,
): Promise<StoryCard[]> {
  // `%`, `_` and `\` are LIKE wildcards; treat them as literal text.
  const pattern = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
  const lyricsAndBody = sql`concat_ws(
    ' ',
    ${stories.title},
    ${stories.subtitle},
    ${stories.album},
    ${bands.name},
    ${stories.lyrics},
    regexp_replace(${stories.bodyHtml}, '<[^>]*>', ' ', 'g')
  )`;

  const rows = await db
    .select(storyCardColumns)
    .from(stories)
    .innerJoin(bands, eq(stories.bandId, bands.id))
    .where(ilike(lyricsAndBody, pattern))
    .orderBy(desc(stories.views), desc(stories.id))
    .limit(limit)
    .offset(offset);

  return rows.map(toStoryCard);
}

export async function getStoryBySlugs(
  bandSlug: string,
  storySlug: string,
): Promise<StoryDetail | null> {
  const [row] = await db
    .select({
      id: stories.id,
      slug: stories.slug,
      title: stories.title,
      subtitle: stories.subtitle,
      album: stories.album,
      youtubeId: stories.youtubeId,
      bodyHtml: stories.bodyHtml,
      lyrics: stories.lyrics,
      seoTitle: stories.seoTitle,
      seoDescription: stories.seoDescription,
      factSheet: stories.factSheet,
      contentUpdatedAt: stories.contentUpdatedAt,
      faqs: stories.faqs,
      coverPath: stories.coverPath,
      views: stories.views,
      publishedAt: stories.publishedAt,
      bandSlug: bands.slug,
      bandName: bands.name,
      bandLogoPath: bands.logoPath,
    })
    .from(stories)
    .innerJoin(bands, eq(stories.bandId, bands.id))
    .where(and(eq(bands.slug, bandSlug), eq(stories.slug, storySlug)))
    .limit(1);

  if (!row) return null;

  const storyTagRows = await db
    .select({ slug: tags.slug, name: tags.name })
    .from(storyTags)
    .innerJoin(tags, eq(storyTags.tagId, tags.id))
    .where(eq(storyTags.storyId, row.id))
    .orderBy(tags.name);

  const { bandSlug: bSlug, bandName, bandLogoPath, ...story } = row;
  return {
    ...story,
    band: { slug: bSlug, name: bandName, logoPath: bandLogoPath },
    tags: storyTagRows,
  };
}

/**
 * Incrementa `views` en una sola sentencia atómica y devuelve el total nuevo.
 * Devuelve `null` si el `id` no existe.
 */
export async function incrementStoryViews(storyId: number): Promise<number | null> {
  const [row] = await db
    .update(stories)
    .set({ views: sql`${stories.views} + 1` })
    .where(eq(stories.id, storyId))
    .returning({ views: stories.views });

  return row?.views ?? null;
}

export async function getRelatedStories(
  storyId: number,
  tagSlugs: string[],
  limit: number,
): Promise<StoryCard[]> {
  if (tagSlugs.length === 0) return [];

  const rows = await db
    .select(storyCardColumns)
    .from(stories)
    .innerJoin(bands, eq(stories.bandId, bands.id))
    .innerJoin(storyTags, eq(storyTags.storyId, stories.id))
    .innerJoin(tags, eq(storyTags.tagId, tags.id))
    .where(and(ne(stories.id, storyId), inArray(tags.slug, tagSlugs)))
    .groupBy(stories.id, bands.id)
    .orderBy(desc(sql`count(${tags.id})`), desc(stories.views), desc(stories.id))
    .limit(limit);

  return rows.map(toStoryCard);
}

export async function getAllStorySlugs(): Promise<{ band: string; song: string }[]> {
  return db
    .select({ band: bands.slug, song: stories.slug })
    .from(stories)
    .innerJoin(bands, eq(stories.bandId, bands.id));
}

export async function getAllStoriesForSitemap(): Promise<
  { band: string; song: string; publishedAt: Date }[]
> {
  return db
    .select({
      band: bands.slug,
      song: stories.slug,
      publishedAt: stories.publishedAt,
    })
    .from(stories)
    .innerJoin(bands, eq(stories.bandId, bands.id))
    .orderBy(desc(stories.publishedAt));
}

export async function getBandBySlug(slug: string): Promise<BandDetail | null> {
  const [band] = await db
    .select({
      id: bands.id,
      slug: bands.slug,
      name: bands.name,
      logoPath: bands.logoPath,
      location: bands.location,
      countryCode: bands.countryCode,
      founded: bands.founded,
      genre: bands.genre,
      description: bands.description,
    })
    .from(bands)
    .where(eq(bands.slug, slug))
    .limit(1);

  return band ?? null;
}

export async function getAlbumsByBand(bandId: number): Promise<BandAlbum[]> {
  const rows = await db
    .select({
      id: albums.id,
      slug: albums.slug,
      name: albums.name,
      releaseDate: albums.releaseDate,
      coverMime: albums.coverMime,
      updatedAt: albums.updatedAt,
    })
    .from(albums)
    .where(eq(albums.bandId, bandId))
    .orderBy(asc(albums.releaseDate), asc(albums.id));

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    releaseDate: row.releaseDate,
    coverUrl: coverUrl(row),
  }));
}

export async function getAlbumBySlugs(
  bandSlug: string,
  albumSlug: string,
): Promise<AlbumDetail | null> {
  const [row] = await db
    .select({
      id: albums.id,
      slug: albums.slug,
      name: albums.name,
      releaseDate: albums.releaseDate,
      context: albums.context,
      coverMime: albums.coverMime,
      sources: albums.sources,
      updatedAt: albums.updatedAt,
      url: albums.url,
      bandId: bands.id,
      bandSlug: bands.slug,
      bandName: bands.name,
      bandLogoPath: bands.logoPath,
    })
    .from(albums)
    .innerJoin(bands, eq(albums.bandId, bands.id))
    .where(and(eq(bands.slug, bandSlug), eq(albums.slug, albumSlug)))
    .limit(1);

  if (!row) return null;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    releaseDate: row.releaseDate,
    context: row.context,
    coverUrl: coverUrl(row),
    sources: row.sources ?? null,
    url: row.url,
    band: {
      id: row.bandId,
      slug: row.bandSlug,
      name: row.bandName,
      logoPath: row.bandLogoPath,
    },
  };
}

/** Resuelve la ficha del álbum de una historia por nombre exacto. */
export async function getAlbumByBandSlugAndName(
  bandSlug: string,
  name: string,
): Promise<{ slug: string; coverUrl: string | null } | null> {
  const [row] = await db
    .select({
      id: albums.id,
      slug: albums.slug,
      coverMime: albums.coverMime,
      updatedAt: albums.updatedAt,
    })
    .from(albums)
    .innerJoin(bands, eq(albums.bandId, bands.id))
    .where(and(eq(bands.slug, bandSlug), eq(albums.name, name)))
    .orderBy(asc(albums.releaseDate))
    .limit(1);

  if (!row) return null;
  return { slug: row.slug, coverUrl: coverUrl(row) };
}

export async function getAllAlbumSlugs(): Promise<{ band: string; album: string }[]> {
  return db
    .select({ band: bands.slug, album: albums.slug })
    .from(albums)
    .innerJoin(bands, eq(albums.bandId, bands.id))
    .where(ne(albums.slug, ""))
    .orderBy(asc(bands.slug), asc(albums.releaseDate));
}

export async function getAllAlbumsForSitemap(): Promise<
  { band: string; album: string; updatedAt: Date }[]
> {
  return db
    .select({
      band: bands.slug,
      album: albums.slug,
      updatedAt: albums.updatedAt,
    })
    .from(albums)
    .innerJoin(bands, eq(albums.bandId, bands.id))
    .where(ne(albums.slug, ""))
    .orderBy(desc(albums.updatedAt));
}

export async function getBandOptions(): Promise<BandOption[]> {
  return db
    .select({ id: bands.id, slug: bands.slug, name: bands.name })
    .from(bands)
    .orderBy(asc(bands.name));
}

export async function getAlbumsForAdmin(bandId: number): Promise<AdminAlbum[]> {
  const rows = await db
    .select({
      id: albums.id,
      slug: albums.slug,
      name: albums.name,
      releaseDate: albums.releaseDate,
      context: albums.context,
      url: albums.url,
      coverMime: albums.coverMime,
      updatedAt: albums.updatedAt,
    })
    .from(albums)
    .where(eq(albums.bandId, bandId))
    .orderBy(asc(albums.releaseDate), asc(albums.id));

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    releaseDate: row.releaseDate,
    context: row.context,
    url: row.url,
    coverUrl: coverUrl(row),
  }));
}

export async function getAllBandSlugs(): Promise<string[]> {
  const rows = await db.select({ slug: bands.slug }).from(bands);
  return rows.map((row) => row.slug);
}
