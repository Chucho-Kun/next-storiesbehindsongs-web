import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { albums, bands, stories } from "../src/db/schema";
import { countWords } from "../src/lib/content-sync";

const strict = process.argv.includes("--strict");

async function main() {
  const storyRows = await db
    .select({
      band: bands.slug,
      song: stories.slug,
      title: stories.title,
      seoTitle: stories.seoTitle,
      seoDescription: stories.seoDescription,
      bodyHtml: stories.bodyHtml,
      factSheet: stories.factSheet,
      contentUpdatedAt: stories.contentUpdatedAt,
    })
    .from(stories)
    .innerJoin(bands, eq(stories.bandId, bands.id));

  const albumRows = await db
    .select({
      band: bands.slug,
      slug: albums.slug,
      name: albums.name,
      context: albums.context,
      coverMime: albums.coverMime,
      sources: albums.sources,
    })
    .from(albums)
    .innerJoin(bands, eq(albums.bandId, bands.id));

  const failures: string[] = [];
  const storyIssues = storyRows
    .map((story) => {
      const words = countWords(story.bodyHtml);
      const titleLength = story.seoTitle?.length ?? 0;
      const descriptionLength = story.seoDescription?.length ?? 0;
      const issues: string[] = [];

      if (story.seoTitle) {
        if (!story.seoDescription) issues.push("seoTitle without seoDescription");
        if (!story.factSheet) issues.push("seoTitle without factSheet");
        if (words < 400) issues.push(`only ${words} words`);
        if (titleLength > 70) issues.push(`title ${titleLength} chars`);
        if (descriptionLength > 0 && (descriptionLength < 100 || descriptionLength > 160)) {
          issues.push(`description ${descriptionLength} chars`);
        }
      }

      if (issues.length > 0) {
        const key = `${story.band}/${story.song}`;
        failures.push(...issues.map((issue) => `${key}: ${issue}`));
      }

      return { ...story, words, titleLength, descriptionLength, issues };
    })
    .filter((story) => story.issues.length > 0);

  const albumIssues = albumRows
    .map((album) => {
      const words = countWords(album.context);
      const issues: string[] = [];
      if (words < 150) issues.push(`${words} words`);
      if (!album.coverMime) issues.push("no cover");
      if (!Array.isArray(album.sources) || album.sources.length === 0) issues.push("no sources");

      if (issues.length > 0) {
        const key = `${album.band}/${album.slug}`;
        failures.push(...issues.map((issue) => `${key}: ${issue}`));
      }

      return { ...album, words, issues };
    })
    .filter((album) => album.issues.length > 0);

  const withSeoTitle = storyRows.filter((story) => story.seoTitle).length;
  const withFactSheet = storyRows.filter((story) => story.factSheet).length;
  const avgWords = Math.round(
    storyRows.reduce((total, story) => total + countWords(story.bodyHtml), 0) /
      Math.max(storyRows.length, 1),
  );
  const albumsReady = albumRows.filter(
    (album) =>
      countWords(album.context) >= 150 &&
      Boolean(album.coverMime) &&
      Array.isArray(album.sources) &&
      album.sources.length > 0,
  ).length;

  console.log(
    `Stories: ${storyRows.length} | seoTitle: ${withSeoTitle} | factSheet: ${withFactSheet} | avg words: ${avgWords}`,
  );
  console.log(`Albums: ${albumRows.length} | ready: ${albumsReady}`);

  if (storyIssues.length > 0) {
    console.log("\nStory issues:");
    for (const story of storyIssues) {
      console.log(`  ${story.band}/${story.song}: ${story.issues.join("; ")}`);
    }
  }

  if (albumIssues.length > 0) {
    console.log("\nAlbum issues:");
    for (const album of albumIssues) {
      console.log(`  ${album.band}/${album.slug}: ${album.issues.join("; ")}`);
    }
  }

  if (strict && failures.length > 0) {
    console.error(`\n${failures.length} issues found (strict mode)`);
    process.exitCode = 1;
    return;
  }

  console.log("\nAudit complete.");
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
