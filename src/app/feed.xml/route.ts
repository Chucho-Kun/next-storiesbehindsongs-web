import { SITE_URL } from "@/lib/analytics";
import { getRecentStoriesForFeed } from "@/db/queries";

export const revalidate = 3600;

const base = SITE_URL.replace(/\/$/, "");
const FEED_LIMIT = 30;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function textOf(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function excerpt(story: {
  subtitle: string | null;
  bodyHtml: string;
  title: string;
  bandName: string;
}): string {
  const source = story.subtitle?.trim() || textOf(story.bodyHtml);
  const flat = source.replace(/\s+/g, " ").trim();
  if (flat.length <= 320) return flat;
  return `${flat.slice(0, 320).replace(/\s+\S*$/, "")}…`;
}

export async function GET() {
  const stories = await getRecentStoriesForFeed(FEED_LIMIT);

  const lastBuildDate = stories[0]?.publishedAt ?? new Date();
  const items = stories
    .map((story) => {
      const link = `${base}/read/${story.bandSlug}/${story.song}/`;
      const description = excerpt(story);

      return [
        "    <item>",
        `      <title>${escapeXml(story.title)} by ${escapeXml(story.bandName)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${story.publishedAt.toUTCString()}</pubDate>`,
        `      <category>${escapeXml(story.bandName)}</category>`,
        `      <description>${escapeXml(description)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const feed = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>Stories Behind Songs</title>",
    `    <link>${base}/</link>`,
    "    <description>Researched stories about how popular songs were written, recorded and received.</description>",
    "    <language>en</language>",
    `    <lastBuildDate>${lastBuildDate.toUTCString()}</lastBuildDate>`,
    `    <atom:link href="${base}/feed.xml" rel="self" type="application/rss+xml" />`,
    items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");

  return new Response(feed, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
