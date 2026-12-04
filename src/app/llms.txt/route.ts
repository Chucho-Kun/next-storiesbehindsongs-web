import { SITE_URL } from "@/lib/analytics";
import { getAlbumsForLlms, getBandsIndex, getStoriesForLlms } from "@/db/queries";

export const revalidate = 3600;

const base = SITE_URL.replace(/\/$/, "");

function oneLine(text: string | null | undefined, max: number): string {
  if (!text) return "";
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

export async function GET() {
  const [bands, albums, stories] = await Promise.all([
    getBandsIndex(),
    getAlbumsForLlms(),
    getStoriesForLlms(),
  ]);

  const lines: string[] = [
    "# Stories Behind Songs",
    "",
    "> Stories Behind Songs publishes researched, English-language stories about how popular songs were written, recorded and received. Every story links to the band, the album and, when verified, a quick-facts table with sources.",
    "",
    "## Editorial policy",
    "",
    "- Facts are attributed to a primary source (label, artist, published interview, reference book or official chart archive) and a secondary source when available.",
    "- We do not invent facts, lyrics explanations or chart positions. A story without a verified fact sheet simply omits the quick-facts table.",
    "- Quotes and excerpts are kept short and linked to the original source.",
    "- The site is free to read and is supported by advertising; no account is required.",
    "",
    `## Bands (${bands.length})`,
    "",
  ];

  for (const band of bands) {
    const details = [
      band.genre ? band.genre.toLowerCase() : null,
      band.location ? `from ${band.location}` : null,
      band.founded ? `founded ${band.founded}` : null,
      band.storyCount === 1 ? "1 story" : `${band.storyCount} stories`,
    ].filter(Boolean);

    lines.push(`- [${band.name}](${base}/bands/${band.slug}/): ${details.join("; ")}.`);
  }

  lines.push("", `## Albums (${albums.length})`, "");

  for (const album of albums) {
    const year = album.releaseDate.slice(0, 4);
    lines.push(
      `- [${album.name} (${year})](${base}/albums/${album.bandSlug}/${album.slug}/): ${album.bandName}.`,
    );
  }

  lines.push("", `## Stories (${stories.length})`, "");

  for (const story of stories) {
    const context = oneLine(story.subtitle, 150) || `The story behind ${story.title}.`;
    lines.push(
      `- [${story.title}](${base}/read/${story.bandSlug}/${story.song}/): ${story.bandName} — ${story.album}. ${context}`,
    );
  }

  lines.push("");

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
