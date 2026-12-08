export type LlmsBand = {
  slug: string;
  name: string;
  location: string | null;
  founded: string | null;
  genre: string | null;
  storyCount: number;
};

export type LlmsAlbum = {
  bandSlug: string;
  bandName: string;
  slug: string;
  name: string;
  releaseDate: string;
};

export type LlmsStory = {
  bandSlug: string;
  bandName: string;
  song: string;
  title: string;
  subtitle: string | null;
  album: string;
};

export type LlmsTxtInput = {
  base: string;
  lastUpdated: Date | string;
  bands: LlmsBand[];
  albums: LlmsAlbum[];
  stories: LlmsStory[];
};

const SCOPE =
  "English-language song stories, bands and albums. Canonical HTML pages only; a convenience index for agents, not a sitemap.";

/** UTC calendar date (YYYY-MM-DD) so the file never depends on the build's timezone. */
export function formatLlmsDate(value: Date | string): string {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error(`Invalid llms.txt date: ${value}`);

  return date.toISOString().slice(0, 10);
}

function oneLine(text: string | null | undefined, max: number): string {
  if (!text) return "";
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  return `${flat.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

export function buildLlmsTxt({
  base: rawBase,
  lastUpdated,
  bands,
  albums,
  stories,
}: LlmsTxtInput): string {
  const base = rawBase.replace(/\/$/, "");

  const lines: string[] = [
    "# Stories Behind Songs",
    "",
    "> Stories Behind Songs publishes researched, English-language stories about how popular songs were written, recorded and received. Every story links to the band, the album and, when verified, a quick-facts table with sources.",
    "",
    `- Scope: ${SCOPE}`,
    `- Last updated: ${formatLlmsDate(lastUpdated)}`,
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

  return lines.join("\n");
}
