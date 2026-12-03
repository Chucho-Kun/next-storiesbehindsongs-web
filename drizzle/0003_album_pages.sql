ALTER TABLE "albums" ALTER COLUMN "legacy_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "albums" ALTER COLUMN "cover_path" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "albums" ADD COLUMN "slug" varchar(255);--> statement-breakpoint
ALTER TABLE "albums" ADD COLUMN "context" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "albums" ADD COLUMN "cover_data" "bytea";--> statement-breakpoint
ALTER TABLE "albums" ADD COLUMN "cover_mime" varchar(64);--> statement-breakpoint
ALTER TABLE "albums" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
WITH base AS (
  SELECT
    "id",
    "band_id",
    COALESCE(
      NULLIF(
        trim(both '-' from regexp_replace(
          regexp_replace(replace(lower("name"), '''', ''), '[^a-z0-9]+', '-', 'g'),
          '-+', '-', 'g'
        )),
        ''
      ),
      'album-' || "id"
    ) AS base_slug
  FROM "albums"
), ranked AS (
  SELECT
    "id",
    base_slug,
    row_number() OVER (PARTITION BY "band_id", base_slug ORDER BY "id") AS rn
  FROM base
)
UPDATE "albums" AS a
SET "slug" = CASE WHEN r.rn = 1 THEN r.base_slug ELSE r.base_slug || '-' || r.rn END
FROM ranked AS r
WHERE r."id" = a."id";--> statement-breakpoint
ALTER TABLE "albums" ALTER COLUMN "slug" SET NOT NULL;--> statement-breakpoint
CREATE INDEX "albums_band_name_idx" ON "albums" USING btree ("band_id","name");--> statement-breakpoint
ALTER TABLE "albums" ADD CONSTRAINT "albums_band_slug_unique" UNIQUE("band_id","slug");
