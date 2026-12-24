ALTER TABLE "albums" ADD COLUMN "views" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX "albums_views_idx" ON "albums" USING btree ("views" DESC NULLS LAST,"id" DESC NULLS LAST);