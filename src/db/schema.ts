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
    youtubeThumbnailId: varchar("youtube_thumbnail_id", { length: 16 }),
    views: integer("views").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique("albums_legacy_id_unique").on(table.legacyId),
    unique("albums_band_slug_unique").on(table.bandId, table.slug),
    index("albums_band_name_idx").on(table.bandId, table.name),
    index("albums_band_id_idx").on(table.bandId),
    index("albums_views_idx").on(table.views.desc(), table.id.desc()),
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

export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: serial("id").primaryKey(),
    endpoint: text("endpoint").notNull(),
    p256dh: varchar("p256dh", { length: 128 }).notNull(),
    auth: varchar("auth", { length: 32 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    lastSuccessAt: timestamp("last_success_at", { withTimezone: true }),
    failureCount: integer("failure_count").notNull().default(0),
    disabledAt: timestamp("disabled_at", { withTimezone: true }),
  },
  (table) => [
    unique("push_subscriptions_endpoint_unique").on(table.endpoint),
    index("push_subscriptions_active_idx").on(table.disabledAt, table.id),
  ],
);

export const pushNotifications = pgTable(
  "push_notifications",
  {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 80 }).notNull(),
    body: varchar("body", { length: 200 }).notNull(),
    url: text("url").notNull(),
    imageUrl: text("image_url"),
    tag: varchar("tag", { length: 32 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    totalCount: integer("total_count").notNull().default(0),
    sentCount: integer("sent_count").notNull().default(0),
    failedCount: integer("failed_count").notNull().default(0),
    removedCount: integer("removed_count").notNull().default(0),
  },
  (table) => [
    unique("push_notifications_tag_unique").on(table.tag),
    index("push_notifications_created_at_idx").on(table.createdAt),
  ],
);
