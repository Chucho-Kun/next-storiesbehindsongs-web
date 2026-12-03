export const COOKIE_NAME = "sbs_favorites";
export const COOKIE_VERSION = 1;
export const MAX_FAVORITES = 20;
export const MAX_COOKIE_BYTES = 3800;
export const MAX_AGE_SECONDS = 31_536_000;
export const FAVORITES_EVENT = "sbs:favorites-changed";

export type Favorite = {
  bandSlug: string;
  band: string;
  songSlug: string;
  song: string;
  /** Album name without the release year. */
  album: string;
  /** Four-digit release year, or an empty string. */
  year: string;
  youtubeId: string;
  coverPath: string;
  albumSlug: string | null;
};

type StoredFavorite = [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string | null,
];

type StoredFavorites = {
  v: number;
  items: StoredFavorite[];
};

export type AddFavoriteResult =
  | { ok: true; items: Favorite[] }
  | { ok: false; reason: "full" };

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const COVER_PATH_PATTERN = /^\/(?!\/)[A-Za-z0-9._~!$&'()*+,;=:@%/-]*$/;
const YEAR_PATTERN = /^\d{4}$/;

export function favoriteKey(
  favorite: Pick<Favorite, "bandSlug" | "songSlug">,
): string {
  return `${favorite.bandSlug}/${favorite.songSlug}`;
}

/** "Misty Mountain Hop | A criticism…" → "Misty Mountain Hop". */
export function songNameFromTitle(title: string): string {
  const [head] = title.split("|");
  const song = head?.trim() ?? "";
  return song || title.trim();
}

/** "Nevermind (1991)" → "1991"; "Hey Jude (Single 1968)" → "1968". */
export function albumYear(album: string): string {
  const match = album.match(/\(([^()]*?(\d{4}))\)\s*$/);
  return match?.[2] ?? "";
}

/** "Nevermind (1991)" → "Nevermind"; "Hey Jude (Single 1968)" → "Hey Jude". */
export function albumName(album: string): string {
  const name = album
    .replace(/\s*\([^()]*\d{4}[^()]*\)\s*$/, "")
    .trim();
  return name || album.trim();
}

function isText(value: unknown, maxLength = 255): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= maxLength
  );
}

function isSlug(value: unknown): value is string {
  return typeof value === "string" && SLUG_PATTERN.test(value);
}

function isCoverPath(value: unknown): value is string {
  return typeof value === "string" && COVER_PATH_PATTERN.test(value);
}

export function isFavorite(value: unknown): value is Favorite {
  if (!value || typeof value !== "object") return false;
  const favorite = value as Record<string, unknown>;

  return (
    isSlug(favorite.bandSlug) &&
    isText(favorite.band) &&
    isSlug(favorite.songSlug) &&
    isText(favorite.song) &&
    isText(favorite.album) &&
    (favorite.year === "" ||
      (typeof favorite.year === "string" && YEAR_PATTERN.test(favorite.year))) &&
    typeof favorite.youtubeId === "string" &&
    YOUTUBE_ID_PATTERN.test(favorite.youtubeId) &&
    isCoverPath(favorite.coverPath) &&
    (favorite.albumSlug === null || isSlug(favorite.albumSlug))
  );
}

export function encodeFavorites(items: Favorite[]): string {
  const payload: StoredFavorites = {
    v: COOKIE_VERSION,
    items: items.map((favorite) => [
      favorite.bandSlug,
      favorite.band,
      favorite.songSlug,
      favorite.song,
      favorite.album,
      favorite.year,
      favorite.youtubeId,
      favorite.coverPath,
      favorite.albumSlug,
    ]),
  };

  return JSON.stringify(payload);
}

export function decodeFavorites(raw: string | null): Favorite[] {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return [];

    const { v, items } = parsed as { v?: unknown; items?: unknown };
    if (v !== COOKIE_VERSION || !Array.isArray(items)) return [];

    const favorites: Favorite[] = [];
    for (const item of items) {
      if (!Array.isArray(item) || item.length !== 9) continue;

      const [
        bandSlug,
        band,
        songSlug,
        song,
        album,
        year,
        youtubeId,
        coverPath,
        albumSlug,
      ] = item;

      const favorite = {
        bandSlug,
        band,
        songSlug,
        song,
        album,
        year,
        youtubeId,
        coverPath,
        albumSlug,
      };

      if (isFavorite(favorite)) favorites.push(favorite);
      if (favorites.length === MAX_FAVORITES) break;
    }

    return favorites;
  } catch {
    return [];
  }
}

export function isFavoriteInList(
  items: Favorite[],
  favorite: Favorite,
): boolean {
  const key = favoriteKey(favorite);
  return items.some((item) => favoriteKey(item) === key);
}

export function canStoreFavorites(items: Favorite[]): boolean {
  if (items.length > MAX_FAVORITES) return false;
  return (
    encodeURIComponent(encodeFavorites(items)).length <= MAX_COOKIE_BYTES
  );
}

export function addFavorite(
  items: Favorite[],
  favorite: Favorite,
): AddFavoriteResult {
  if (isFavoriteInList(items, favorite)) {
    return { ok: true, items };
  }

  if (items.length >= MAX_FAVORITES) {
    return { ok: false, reason: "full" };
  }

  const next = [favorite, ...items];
  if (!canStoreFavorites(next)) {
    return { ok: false, reason: "full" };
  }

  return { ok: true, items: next };
}

export function removeFavorite(items: Favorite[], key: string): Favorite[] {
  return items.filter((item) => favoriteKey(item) !== key);
}
