ALTER TABLE "stories" ADD COLUMN "short_title" varchar(255);--> statement-breakpoint
ALTER TABLE "stories" ADD COLUMN "short_description" text;--> statement-breakpoint
ALTER TABLE "stories" ADD COLUMN "short_published_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "stories" ADD COLUMN "short_duration_seconds" integer;