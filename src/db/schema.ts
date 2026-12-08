import {
  customType,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  unique,
  varchar,
} from "drizzle-orm/pg-core";
import type { AlbumSource } from "../lib/album-sources";
import type { StoryFactSheet } from "../lib/story-facts";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

export const bands = pgTable(
  "bands",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 255 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    logoPath: text("logo_path").notNull(),
    location: text("location").notNull().default(""),
    countryCode: varchar("country_code", { length: 2 }).notNull().default(""),
    founded: varchar("founded", { length: 16 }).notNull().default(""),
    genre: varchar("genre", { length: 64 }).notNull().default(""),
    description: text("description").notNull().default(""),
  },
  (table) => [unique("bands_slug_unique").on(table.slug)],
);

export const albums = pgTable(
  "albums",
  {
    id: serial("id").primaryKey(),
    legacyId: integer("legacy_id"),
    bandId: integer("band_id")
      .notNull()
      .references(() => bands.id),
    slug: varchar("slug", { length: 255 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    releaseDate: date("release_date").notNull(),
    context: text("context").notNull().default(""),
    coverPath: text("cover_path").notNull().default(""),
    coverData: bytea("cover_data"),
    coverMime: varchar("cover_mime", { length: 64 }),
    sources: jsonb("sources").$type<AlbumSource[]>(),
    url: text("url").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique("albums_legacy_id_unique").on(table.legacyId),
    unique("albums_band_slug_unique").on(table.bandId, table.slug),
    index("albums_band_name_idx").on(table.bandId, table.name),
    index("albums_band_id_idx").on(table.bandId),
  ],
);

export const stories = pgTable(
  "stories",
  {
    id: serial("id").primaryKey(),
    legacyId: integer("legacy_id").notNull(),
    bandId: integer("band_id")
      .notNull()
      .references(() => bands.id),
    slug: varchar("slug", { length: 255 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    subtitle: text("subtitle"),
    album: varchar("album", { length: 255 }).notNull(),
    youtubeId: varchar("youtube_id", { length: 32 }).notNull(),
    shortId: varchar("short_id", { length: 32 }),
    shortRange: varchar("short_range", { length: 32 }),
    shortTitle: varchar("short_title", { length: 255 }),
    shortDescription: text("short_description"),
    shortPublishedAt: timestamp("short_published_at", { withTimezone: true }),
    shortDurationSeconds: integer("short_duration_seconds"),
    bodyHtml: text("body_html").notNull(),
    lyrics: text("lyrics"),
    seoTitle: varchar("seo_title", { length: 255 }),
    seoDescription: text("seo_description"),
    factSheet: jsonb("fact_sheet").$type<StoryFactSheet>(),
    contentUpdatedAt: timestamp("content_updated_at", { withTimezone: true }),
    faqs: jsonb("faqs").$type<{
      author: string;
      meaning: string;
      facts: string;
      lyrics: string;
    }>(),
    coverPath: text("cover_path").notNull(),
    views: integer("views").notNull().default(0),
    publishedAt: timestamp("published_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("stories_band_slug_unique").on(table.bandId, table.slug),
    index("stories_views_idx").on(table.views),
    index("stories_id_desc_idx").on(table.id.desc()),
  ],
);

export const tags = pgTable(
  "tags",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 255 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
  },
  (table) => [unique("tags_slug_unique").on(table.slug)],
);

export const storyTags = pgTable(
  "story_tags",
  {
    storyId: integer("story_id")
      .notNull()
      .references(() => stories.id),
    tagId: integer("tag_id")
      .notNull()
      .references(() => tags.id),
  },
  (table) => [primaryKey({ columns: [table.storyId, table.tagId] })],
);
