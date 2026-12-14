import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const BEATLES_PLAYLIST_ID = "PLK3tj8T5ktko";
export const BEATLES_BAND_SLUG = "the-beatles";
export const BEATLES_CHANNEL_ID = "UCn2pVT9umoWZ8pZxUcsbwXA";

const PLAYLIST_PATH = join(process.cwd(), "content", "top-beatles-songs.json");
const OVERRIDES_PATH = join(
  process.cwd(),
  "content",
  "top-beatles-songs.overrides.json",
);

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export type BeatlesPlaylistVideo = {
  youtubeId: string;
  /** Nombre visible, con override aplicado. */
  song: string;
  /** Nombre extraído de la descripción antes del override. */
  songRaw: string;
  title: string;
  publishedAt?: string;
};

export type BeatlesPlaylist = {
  version: 1;
  playlistId: typeof BEATLES_PLAYLIST_ID;
  band: typeof BEATLES_BAND_SLUG;
  updatedAt: string;
  videos: BeatlesPlaylistVideo[];
};

export type BeatlesOverride = {
  song?: string;
  story?: string;
};

export type BeatlesOverrides = Record<string, BeatlesOverride>;

export type BeatlesStory = { slug: string; title: string };

export type BeatlesVideoWithStory = BeatlesPlaylistVideo & { story?: string };

type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

function text(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null;
}

/**
 * Extrae la canción de la primera línea de la descripción:
 * `Here Comes The Sun by #thebeatles`.
 */
export function parseSongFromDescription(description: string): string | null {
  if (typeof description !== "string") return null;
  const line = description.split(/\r?\n/, 1)[0]?.trim() ?? "";
  if (!line) return null;

  const match = line.match(/^(.*?)\s+by\s+#thebeatles\s*$/i);
  if (!match) return null;

  const song = match[1].replace(/\s+/g, " ").trim();
  return song.length > 0 && song.length <= 120 ? song : null;
}

/** Minúsculas, sin diacríticos ni apóstrofes; el resto de signos colapsa a espacio. */
export function normalizeSongTitle(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’‘`´]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Slug de la ficha de una canción, o `null` si no existe. El override manda. */
export function matchStorySlug(
  song: string,
  stories: readonly BeatlesStory[],
  overrideStory?: string,
): string | null {
  if (overrideStory) {
    return stories.some((story) => story.slug === overrideStory)
      ? overrideStory
      : null;
  }

  const needle = normalizeSongTitle(song);
  if (!needle) return null;

  return (
    stories.find((story) => normalizeSongTitle(story.title) === needle)?.slug ??
    null
  );
}

/** Overrides `story` que apuntan a una ficha inexistente. */
export function unknownStoryOverrides(
  overrides: BeatlesOverrides,
  stories: readonly BeatlesStory[],
): string[] {
  const slugs = new Set(stories.map((story) => story.slug));
  return Object.entries(overrides)
    .filter(([, override]) => override.story && !slugs.has(override.story))
    .map(([youtubeId, override]) => `${youtubeId} → ${override.story}`);
}

export function parseBeatlesPlaylist(value: unknown): ParseResult<BeatlesPlaylist> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, errors: ["beatles playlist must be an object"] };
  }

  const record = value as Record<string, unknown>;
  const errors: string[] = [];

  if (record.version !== 1) errors.push("version must be 1");
  if (record.playlistId !== BEATLES_PLAYLIST_ID) {
    errors.push(`playlistId must be ${BEATLES_PLAYLIST_ID}`);
  }
  if (record.band !== BEATLES_BAND_SLUG) {
    errors.push(`band must be ${BEATLES_BAND_SLUG}`);
  }

  const updatedAt = text(record.updatedAt, 10);
  if (
    !updatedAt ||
    !ISO_DATE.test(updatedAt) ||
    Number.isNaN(Date.parse(`${updatedAt}T00:00:00Z`))
  ) {
    errors.push("updatedAt must be an ISO date (YYYY-MM-DD)");
  }

  if (!Array.isArray(record.videos) || record.videos.length === 0) {
    errors.push("videos must be a non-empty array");
    return { ok: false, errors };
  }

  const videos: BeatlesPlaylistVideo[] = [];
  const ids = new Set<string>();

  record.videos.forEach((item, index) => {
    const prefix = `videos[${index}]`;
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      errors.push(`${prefix} must be an object`);
      return;
    }

    const entry = item as Record<string, unknown>;
    const before = errors.length;
    const youtubeId = text(entry.youtubeId, 11);
    if (!youtubeId || !YOUTUBE_ID.test(youtubeId)) {
      errors.push(`${prefix}.youtubeId must be 11 characters`);
    } else if (ids.has(youtubeId)) {
      errors.push(`${prefix}.youtubeId ${youtubeId} is duplicated`);
    } else {
      ids.add(youtubeId);
    }

    const song = text(entry.song, 120);
    if (!song) errors.push(`${prefix}.song must be 1-120 characters`);

    const songRaw = text(entry.songRaw, 120);
    if (!songRaw) errors.push(`${prefix}.songRaw must be 1-120 characters`);

    const title = text(entry.title, 255);
    if (!title) errors.push(`${prefix}.title must be 1-255 characters`);

    let publishedAt: string | undefined;
    if (entry.publishedAt !== undefined) {
      if (
        typeof entry.publishedAt !== "string" ||
        Number.isNaN(Date.parse(entry.publishedAt))
      ) {
        errors.push(`${prefix}.publishedAt must be an ISO date`);
      } else {
        publishedAt = entry.publishedAt;
      }
    }

    if (
      before === errors.length &&
      youtubeId &&
      song &&
      songRaw &&
      title
    ) {
      videos.push({
        youtubeId,
        song,
        songRaw,
        title,
        ...(publishedAt ? { publishedAt } : {}),
      });
    }
  });

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      version: 1,
      playlistId: BEATLES_PLAYLIST_ID,
      band: BEATLES_BAND_SLUG,
      updatedAt: updatedAt as string,
      videos,
    },
  };
}

export function parseBeatlesOverrides(value: unknown): ParseResult<BeatlesOverrides> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, errors: ["beatles overrides must be an object"] };
  }

  const record = value as Record<string, unknown>;
  const errors: string[] = [];
  const overrides: BeatlesOverrides = {};

  for (const [youtubeId, raw] of Object.entries(record)) {
    if (!YOUTUBE_ID.test(youtubeId)) {
      errors.push(`${youtubeId}: youtubeId must be 11 characters`);
      continue;
    }
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      errors.push(`${youtubeId} must be an object`);
      continue;
    }

    const entry = raw as Record<string, unknown>;
    const override: BeatlesOverride = {};

    if (entry.song !== undefined) {
      const song = text(entry.song, 120);
      if (!song) errors.push(`${youtubeId}.song must be 1-120 characters`);
      else override.song = song;
    }

    if (entry.story !== undefined) {
      if (typeof entry.story !== "string" || !SLUG.test(entry.story)) {
        errors.push(`${youtubeId}.story must be a kebab-case slug`);
      } else {
        override.story = entry.story;
      }
    }

    if (Object.keys(override).length > 0) overrides[youtubeId] = override;
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, value: overrides };
}

export async function loadBeatlesPlaylist(): Promise<BeatlesPlaylist> {
  const raw = await readFile(PLAYLIST_PATH, "utf8");
  const parsed = parseBeatlesPlaylist(JSON.parse(raw));
  if (!parsed.ok) {
    throw new Error(`content/top-beatles-songs.json: ${parsed.errors.join("; ")}`);
  }
  return parsed.value;
}

export async function loadBeatlesOverrides(): Promise<BeatlesOverrides> {
  let raw: string;
  try {
    raw = await readFile(OVERRIDES_PATH, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw error;
  }

  const parsed = parseBeatlesOverrides(JSON.parse(raw));
  if (!parsed.ok) {
    throw new Error(
      `content/top-beatles-songs.overrides.json: ${parsed.errors.join("; ")}`,
    );
  }
  return parsed.value;
}
