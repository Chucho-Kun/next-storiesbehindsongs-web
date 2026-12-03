ALTER TABLE "albums" ADD COLUMN "sources" jsonb;--> statement-breakpoint
ALTER TABLE "stories" ADD COLUMN "seo_title" varchar(255);--> statement-breakpoint
ALTER TABLE "stories" ADD COLUMN "seo_description" text;--> statement-breakpoint
ALTER TABLE "stories" ADD COLUMN "fact_sheet" jsonb;--> statement-breakpoint
ALTER TABLE "stories" ADD COLUMN "content_updated_at" timestamp with time zone;