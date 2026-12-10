import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

export type TopSong = {
  rank: number;
  song: string;
  album: string;
  year: number;
  /** Slug de `/read/<band>/<story>/`; ausente si la canción no tiene ficha. */
  story?: string;
  note: string;
};

export type TopSongs = {
  version: 1;
  band: string;
  title: string;
  intro: string;
  /** ISO date (`YYYY-MM-DD`) para el sitemap. */
  updatedAt: string;
  songs: TopSong[];
};

type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const EXPECTED_SONGS = 20;
const TOP_SONGS_DIR = join(process.cwd(), "content", "top-songs");

function text(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= max ? trimmed : null;
}

function isYear(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 1900 && (value as number) <= 2100;
}

/**
 * Validador puro del TOP 20. `knownStories` permite comprobar que cada enlace
 * apunta a una ficha existente sin acoplar el parser a la base de datos.
 */
export function parseTopSongs(
  value: unknown,
  knownStories?: ReadonlySet<string>,
): ParseResult<TopSongs> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, errors: ["top songs must be an object"] };
  }

  const record = value as Record<string, unknown>;
  const errors: string[] = [];

  if (record.version !== 1) errors.push("version must be 1");

  const band =
    typeof record.band === "string" && SLUG.test(record.band) ? record.band : null;
  if (!band) errors.push("band must be a kebab-case slug");

  const title = text(record.title, 120);
  if (!title) errors.push("title must be 1-120 characters");

  const intro = text(record.intro, 600);
  if (!intro) errors.push("intro must be 1-600 characters");

  const updatedAt = text(record.updatedAt, 10);
  if (!updatedAt || !ISO_DATE.test(updatedAt) || Number.isNaN(Date.parse(`${updatedAt}T00:00:00Z`))) {
    errors.push("updatedAt must be an ISO date (YYYY-MM-DD)");
  }

  if (!Array.isArray(record.songs)) {
    errors.push("songs must be an array");
    return { ok: false, errors };
  }

  if (record.songs.length !== EXPECTED_SONGS) {
    errors.push(`songs must have exactly ${EXPECTED_SONGS} entries`);
  }

  const songs: TopSong[] = [];
  const ranks = new Set<number>();
  const names = new Set<string>();
  const storySlugs = new Set<string>();

  record.songs.forEach((item, index) => {
    const prefix = `songs[${index}]`;
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      errors.push(`${prefix} must be an object`);
      return;
    }

    const entry = item as Record<string, unknown>;
    const rank = entry.rank;
    if (!Number.isInteger(rank) || (rank as number) < 1 || (rank as number) > EXPECTED_SONGS) {
      errors.push(`${prefix}.rank must be an integer between 1 and ${EXPECTED_SONGS}`);
    } else if (ranks.has(rank as number)) {
      errors.push(`${prefix}.rank ${rank} is duplicated`);
    } else {
      ranks.add(rank as number);
    }

    const name = text(entry.song, 120);
    if (!name) errors.push(`${prefix}.song must be 1-120 characters`);
    else if (names.has(name.toLocaleLowerCase("en-US"))) {
      errors.push(`${prefix}.song ${name} is duplicated`);
    } else {
      names.add(name.toLocaleLowerCase("en-US"));
    }

    const album = text(entry.album, 120);
    if (!album) errors.push(`${prefix}.album must be 1-120 characters`);

    if (!isYear(entry.year)) errors.push(`${prefix}.year must be between 1900 and 2100`);

    const note = text(entry.note, 400);
    if (!note) errors.push(`${prefix}.note must be 1-400 characters`);

    let story: string | undefined;
    if (entry.story !== undefined) {
      if (typeof entry.story !== "string" || !SLUG.test(entry.story)) {
        errors.push(`${prefix}.story must be a kebab-case slug`);
      } else if (storySlugs.has(entry.story)) {
        errors.push(`${prefix}.story ${entry.story} is duplicated`);
      } else if (knownStories && !knownStories.has(entry.story)) {
        errors.push(`${prefix}.story ${entry.story} is an unknown story`);
      } else {
        story = entry.story;
        storySlugs.add(entry.story);
      }
    }

    if (rank && name && album && isYear(entry.year) && note) {
      songs.push({
        rank: rank as number,
        song: name,
        album,
        year: entry.year,
        note,
        ...(story ? { story } : {}),
      });
    }
  });

  for (let rank = 1; rank <= EXPECTED_SONGS; rank += 1) {
    if (!ranks.has(rank)) errors.push(`rank ${rank} is missing`);
  }

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      version: 1,
      band: band as string,
      title: title as string,
      intro: intro as string,
      updatedAt: updatedAt as string,
      songs: songs.sort((a, b) => a.rank - b.rank),
    },
  };
}

/** Enlaces `story` que no existen en el catálogo de la banda. */
export function unknownStoryLinks(
  data: TopSongs,
  knownStories: ReadonlySet<string>,
): string[] {
  return data.songs
    .filter((song) => song.story && !knownStories.has(song.story))
    .map((song) => `${song.song} → ${song.story}`);
}

/** `null` si la banda no tiene archivo; lanza si el archivo existe y es inválido. */
export async function loadTopSongs(band: string): Promise<TopSongs | null> {
  if (!SLUG.test(band)) return null;

  let raw: string;
  try {
    raw = await readFile(join(TOP_SONGS_DIR, `${band}.json`), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }

  const parsed = parseTopSongs(JSON.parse(raw));
  if (!parsed.ok) {
    throw new Error(`content/top-songs/${band}.json: ${parsed.errors.join("; ")}`);
  }
  return parsed.value;
}

export async function listTopSongs(): Promise<TopSongs[]> {
  const entries = await readdir(TOP_SONGS_DIR, { withFileTypes: true }).catch(() => []);
  const bands = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => entry.name.replace(/\.json$/, ""))
    .sort();

  const lists = await Promise.all(bands.map((band) => loadTopSongs(band)));
  return lists.filter((list): list is TopSongs => list !== null);
}
