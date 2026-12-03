import { and, asc, desc, eq, ilike, inArray, ne, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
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
  name: string;
  releaseDate: string;
  coverPath: string;
  url: string;
};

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
  return db
    .select({
      id: albums.id,
      name: albums.name,
      releaseDate: albums.releaseDate,
      coverPath: albums.coverPath,
      url: albums.url,
    })
    .from(albums)
    .where(eq(albums.bandId, bandId))
    .orderBy(asc(albums.releaseDate), asc(albums.id));
}

export async function getAllBandSlugs(): Promise<string[]> {
  const rows = await db.select({ slug: bands.slug }).from(bands);
  return rows.map((row) => row.slug);
}
