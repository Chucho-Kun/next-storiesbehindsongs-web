const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_PLAYLIST_ID = /^[A-Za-z0-9_-]{12,64}$/;

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
]);

const SHORT_HOST = "youtu.be";

function parseUrl(value: string): URL | null {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  try {
    return new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }
}

function validId(value: string | null | undefined): string | null {
  return value && YOUTUBE_ID.test(value) ? value : null;
}

function validPlaylistId(value: string | null | undefined): string | null {
  return value && YOUTUBE_PLAYLIST_ID.test(value) ? value : null;
}

export type YouTubeSource =
  | { kind: "video"; id: string }
  | { kind: "playlist"; id: string };

/**
 * Devuelve el id de 11 caracteres de una URL de YouTube, o `null` si la URL
 * no es de un host permitido, no contiene un id válido o es una playlist sin
 * `v`.
 */
export function parseYouTubeId(url: string): string | null {
  const parsed = parseUrl(url);
  if (!parsed) return null;

  const host = parsed.hostname.toLowerCase();
  const segments = parsed.pathname.split("/").filter(Boolean);

  if (host === SHORT_HOST) {
    return validId(segments[0]);
  }

  if (!YOUTUBE_HOSTS.has(host)) return null;

  if (segments[0] === "watch") {
    return validId(parsed.searchParams.get("v"));
  }

  if (
    segments[0] === "shorts" ||
    segments[0] === "embed" ||
    segments[0] === "live"
  ) {
    return validId(segments[1]);
  }

  return null;
}

/** `https://www.youtube.com/watch?v={id}` o `null` si la URL no es válida. */
export function normalizeYouTubeUrl(url: string): string | null {
  const id = parseYouTubeId(url);
  return id ? `https://www.youtube.com/watch?v=${id}` : null;
}

/**
 * Id de una playlist de YouTube (`/playlist?list=`, `/embed/videoseries?list=`)
 * o `null`. Un `watch?v=...&list=...` se sigue tratando como video individual.
 */
export function parseYouTubePlaylistId(url: string): string | null {
  const parsed = parseUrl(url);
  if (!parsed) return null;

  const host = parsed.hostname.toLowerCase();
  if (!YOUTUBE_HOSTS.has(host)) return null;

  const segments = parsed.pathname.split("/").filter(Boolean);
  if (segments[0] === "playlist") {
    return validPlaylistId(parsed.searchParams.get("list"));
  }
  if (segments[0] === "embed" && segments[1] === "videoseries") {
    return validPlaylistId(parsed.searchParams.get("list"));
  }

  return null;
}

/** Acepta tanto un video individual como una playlist de YouTube. */
export function parseYouTubeSource(url: string): YouTubeSource | null {
  const playlistId = parseYouTubePlaylistId(url);
  if (playlistId) return { kind: "playlist", id: playlistId };

  const videoId = parseYouTubeId(url);
  return videoId ? { kind: "video", id: videoId } : null;
}

/** Normaliza video o playlist a su URL canónica de YouTube. */
export function normalizeYouTubeSourceUrl(url: string): string | null {
  const source = parseYouTubeSource(url);
  if (!source) return null;
  return source.kind === "playlist"
    ? `https://www.youtube.com/playlist?list=${source.id}`
    : `https://www.youtube.com/watch?v=${source.id}`;
}

/** Extrae el id de 11 caracteres de la miniatura que devuelve oEmbed. */
export function thumbnailVideoIdFromUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const match = /\/vi\/([A-Za-z0-9_-]{11})\//.exec(value);
  return match ? match[1] : null;
}

/**
 * Convierte una URL legacy (`youtubevideo.blog/read/.../{id}/`) en una URL de
 * YouTube. Recorre los segmentos del path desde el final y toma el último de
 * 11 caracteres, porque un slug anterior como `gal-godonut` también mide 11.
 */
export function normalizeLegacyYouTubeUrl(url: string): string | null {
  const direct = normalizeYouTubeUrl(url);
  if (direct) return direct;

  const parsed = parseUrl(url);
  if (!parsed) return null;

  const segments = parsed.pathname.split("/").filter(Boolean);
  for (let index = segments.length - 1; index >= 0; index--) {
    const id = validId(segments[index]);
    if (id) return `https://www.youtube.com/watch?v=${id}`;
  }

  return null;
}
